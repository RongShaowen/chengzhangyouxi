# 阶段 2 工程底座准备与 E4 修复（工程师）

- 时间：2026-12-21 15:45（Asia/Shanghai）
- 交接依据：/workspace/project/handoffs/stage2-eng-prep.md
- 状态：**待复核**。不称为阶段 2 完成，也不称为阶段 1 之外的内容已交付。**未部署公网**，本机预览只监听 127.0.0.1:5173。
- 改动前备份：/workspace/stage2-prep-backup/app-src-before-stage2-prep.tgz（不含 node_modules、pyodide、sqljs）

## 一、关闭 E4（favicon 404）+ 1-03/1-06 自评提示文案

### 改动文件
| 文件 | 改动 |
| --- | --- |
| public/favicon.ico（新增） | 由现有 public/icons/icon-192.png 生成的真实 ICO，含 16/32/48 三种尺寸 |
| index.html | 增加 \`<link rel="icon" href="./favicon.ico" sizes="any" />\` 和 192px PNG 图标引用 |
| src/main.ts | 1-03（含变体重试）局限说明下的自评提示改为新文案 |
| src/content/slice.json | 1-06 正题及变体 1-06-A、1-06-B 的 selfAssessmentNote 改为新文案（只改文案，不改任何判题字段） |

### 新文案
- 1-03：「这是自评：提交时结合自评量表与本机内容规则校验，不经由 AI 评分。量表分数默认是 4 分，但默认分数本身不算通过；已提交说明、每个维度摘出原文、均分 ≥4/5，并且局限说明内容通过本机规则校验时，这次自评才算这一次对说明的判定。」
- 1-06（正题与两个变体）：「这是自评：提交时结合自评量表与本机内容规则校验，不经由 AI 评分。量表分数默认是 4 分，但默认分数本身不算通过；作品已提交、每个计分维度都摘出文中对应原文、量表均分 ≥4/5，并且作文内容通过本机规则校验时，这次自评才算这一次的判定。自评分不把项目验收线标成通过。」
- 改前检查：tests/ 与 scripts/ 中没有任何对「尚未独立核对」或自评提示原文的断言，改文案不影响既有测试。
- 判题边界未动：浏览器验证中，1-03 局限说明写「今天天气不错」、1-06 作文写「随便写一句测试。」（分数保持默认 4）仍未掌握；合格作答仍掌握。

## 二、阶段 2 按单元扩展的前端与数据底座

### 新增/改动文件
| 文件 | 说明 |
| --- | --- |
| src/content/chapter1.json（新增） | 第 1 章结构：6 个单元 × 6 关（36 关，标题与题型取自 curriculum/chapter-1-levels.md）、各单元跳级测验 U1-SKIP…U6-SKIP 及该单元要求的题型、BOSS1 预留。只含结构，不含题目 |
| src/content/skip-tests.json（新增） | 跳级测验题库登记表，当前为空（\`"quizzes": {}\`）。只有标记 reviewed 且包含该单元全部要求题型的题库才会被加载 |
| src/content/registry.ts（新增） | 内容注册与加载：阶段 1 slice.json 仍是已交付关卡的内容源；提供单元/关卡查询、交付状态、已评审跳级题库查询、结构自检。新关卡（1-02、1-04、1-05 等）评审通过后只需把内容登记进 LEVEL_CONTENT |
| src/engine/skipTest.ts（新增） | 跳级测验引擎：状态 未开始/进行中/已离开/已通过（另有 已提交未通过）；各题草稿保存、续做时恢复；已提交的题保留；所有题都提交且通过、且题库包含该单元要求的全部题型才记通过；带第二件事的题（单元 6）须第二件事已提交并判定；无提示（skipTestHints 恒为空）；通过后标记 reviewQueued |
| src/engine/chapterUnlock.ts（新增） | 第 1 章单元解锁视图：阶段 1 已交付关卡沿用切片顺序；跳级通过则该单元各关记为“跳级完成”、单元记为完成；Boss 只在单元 6 完成后打开；跳级入口状态 not-open/locked/available |
| src/types.ts | ProgressState 增加可选字段 schemaVersion、skipTests；新增 PROGRESS_SCHEMA_VERSION = 2。version 仍为 1，IndexedDB 键名不变 |
| src/engine/store.ts | 读取旧存档时补上空的 skipTests，不丢弃阶段 1 存档 |
| src/engine/progressIO.ts | 导出加 format/schemaVersion/exportedAt 与 skipTests；导入严格校验并向下兼容阶段 1 旧版导出 |
| src/main.ts | 侧栏原「本切片未包含的中间关」列表换成可折叠的「第 1 章 · 6 个单元总览」（6 单元、36 关及交付/掌握状态、6 个跳级测验显示“尚未开放（题库待评审交付）”、Boss 预留）；跳级测验界面渲染函数已具备，但只在题库已评审交付且从入口进入时可达；导入结果改为页面内提示，失败时不替换当前进度 |
| tests/stage2-prep.test.ts（新增） | 20 项新测试 |
| scripts/browser-stage2-prep.mjs（新增） | 浏览器验证脚本 |

### 设计说明
- 阶段 1 导航与解锁仍完全由 engine/unlock.ts 的 statusesFor 决定，本次未改 unlock.ts 及任何判题文件（writing.ts、rewriteJudge.ts、reviewJudge.ts、retry.ts、hints.ts 等）。
- 单元总览只展示，不含可点击进入未交付内容的按钮；跳级测验在题库交付前没有入口按钮，因此不影响阶段 1 现有导航和测试脚本的按钮定位。
- 跳级测验界面目前没有接入各题判题器（skipGraders 为空），题库交付时按题目接入对应判题。
- 导入校验：非法 JSON、非对象、版本不符、格式标识不符、公司名不符、缺指标或指标非数字、缺任一阶段 1 关卡、掌握记录非布尔、草稿非对象、跳级测验编号或状态无效、结构版本高于 2，都会抛出中文错误；界面显示“导入失败：…当前进度没有改变。”并保持原进度。

## 三、验证结果

### 单元测试
- \`npx vitest run\`：15 个文件、**301 项全部通过**（原 281 项 + 新增 20 项）。输出：/workspace/project/app/test-output.txt
- 新增测试覆盖：章节结构（6 单元/36 关/U1–U6-SKIP/Boss 预留）、阶段 1 内容加载、跳级题库未评审不加载、单元视图与原 statusesFor 一致、跳级通过后的完成与解锁、跳级状态流转、草稿经存储接口保存后续做、全过判定、缺题型不通过、第二件事、Boss 条件、导出往返、旧版兼容、11 类非法输入拒绝、favicon 文件与引用、1-03/1-06 文案。

### 构建与预览
- \`npm run build\` 成功，输出：/workspace/project/app/build-output-stage2-prep.txt
- 新构建脚本：**assets/index-DMvRlOz1.js**（样式 assets/index-S2GFOBHE.css）；dist/favicon.ico 存在（390 字节）。
- 预览 http://127.0.0.1:5173/（vite preview，仅监听 127.0.0.1）返回 assets/index-DMvRlOz1.js；\`/favicon.ico\` 返回 HTTP 200，Content-Type image/x-icon。

### 浏览器验证
- 新脚本 scripts/browser-stage2-prep.mjs：连续 3 次运行均 **48 项通过、FAILED_CHECKS 0、CONSOLE_CLEAN**（无 pageerror、无 console.error、无 HTTP ≥ 400 响应）。覆盖首页、章节总览、1-01、D0、1-03、1-06、1-12、复习、1-01 变体 A 重试、1-03/1-06 变体重试页文案、导出/导入（新版往返、旧版兼容、非法 JSON/结构损坏/非对象被拒且进度不变）、375px 无横向溢出。输出：/workspace/project/app/browser-stage2-prep-output.txt；截图 screenshot-stage2-prep-*.png；导入导出样本 regression-stage2-prep/。
- 说明：无头 Chrome 本次没有主动请求 favicon（请求列表中无 favicon），因此以直接请求 /favicon.ico 返回 200 和全程无 404 为准。
- 阶段 1 回归 scripts/browser-fix-playtest-r1-r4.mjs：**110 项通过、FAILED_CHECKS 0、CONSOLE_CLEAN**（此前的 favicon 404 已消失）。输出：/workspace/project/app/browser-fix-playtest-r1-r4-output.txt

## 四、未做与待办
- 单元 1 新题库（1-02、1-04、1-05、U1-SKIP）尚未接入，等评审通过后填入内容 JSON 并登记。
- 跳级测验的逐题判题器、跳级完成后进入复习队列的实际复习调度尚未接入（只记录 reviewQueued）。
- 第 1 章导航的最终形态待游戏设计师 stage2-unit1-flow.md 评审后对齐；当前总览为底座展示。
- 游戏内 IndexedDB 仍用阶段 1 键名 qinglan-pm-stage1-progress，以保证旧进度不丢。
