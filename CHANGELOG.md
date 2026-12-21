# 更新记录（CHANGELOG）

时间均为 Asia/Shanghai（UTC+8）。

## 2026-12-15 19:42 — 同步 followup-role 的复核记录、交接和回归日志

- 改动前备份：`/workspace/github-sync-backups/chengzhangyouxi/20261215-194212/`（副本在 afd5060 时的完整内容，含 .git，258 个已跟踪文件逐一比对一致）。
- 先执行 `git pull --ff-only`：已是最新。
- 从源目录 `/project` 同步（排除 node_modules、dist、密钥、.env、png/webp 截图；`app/public/icons/` 保留）：
  - 更新 `DECISIONS.md`：追加 2026-12-15 19:31 制作人复核 followup-role、交专家复核，以及 19:42 专家复核 followup-role 通过、安排试玩复核两条记录。
  - 更新 `STATUS.md`：追加 19:31 制作人复核和 19:42 专家复核通过、安排试玩测试复核的状态说明。
  - 更新 `app/STAGE1-NOTES.md`：追加 1-06 变体 B 场景 followup-role 的修复说明、自动化结果（13 个文件、227 项通过）和回归日志说明。
  - 新增 `handoffs/stage1-producer-review-followup-role.md`、`handoffs/stage1-expert-recheck-followup-role.md`、`handoffs/stage1-playtest-recheck-followup-role.md`：制作人复核、专家复核请求和试玩复核交接。
  - 新增 `reviews/stage1-expert-recheck-followup-role.md`：专家复核记录，结论为第 1 至第 5 项通过。
  - 新增 `app/regression-followup-role/`：12 份回归日志（.log）。
- 源码和测试本次没有变化。
- 更新 `README.md` 的「最近一次更新」。
- 本次只是同步，未做复核。状态仍是待复核。不要称为阶段 1 完成。未部署。

## 2026-12-15 19:28 — 同步 5 份浏览器核对输出

- 改动前备份：`/workspace/github-sync-backups/chengzhangyouxi/20261215-192817/`（副本在 b17efe3 时的完整内容，含 .git，587 个文件与副本逐一比对一致）。
- 先执行 `git pull --ff-only`：已是最新。
- 从源目录 `/project` 同步（排除 node_modules、dist、密钥、.env、png/webp 截图；`app/public/icons/` 保留），更新了 5 份浏览器核对输出：
  - 更新 `app/browser-fix-retry-variant-followup-role-output.txt`：上一版末尾为 `PASS false`，其中 ROLE_REJECTED 和 NEAR_REJECTED 记录为 false；源目录这一版中专家点名的五句（ROLE1–ROLE5）和邻近写法（NEAR1–NEAR6）均为「进行中」、MASTERED false，ROLE_REJECTED 和 NEAR_REJECTED 均为 true，末尾为 `PASS true`。
  - 更新 `app/browser-fix-retry-variant-followup-scene-output.txt`：新增一段抽到「当事人重复追问时的说明」并跳过（SKIP_ALREADY_SEEN）的记录，变体 A 的尝试次数由 3 变为 4，末尾仍为 `PASS true`。
  - 更新 `app/browser-fix-retry-variant-scene-span-output.txt`：新增若干跳过已见变体的记录，部分用例顺序和变体标题有变化，末尾仍为 `PASS true`。
  - 更新 `app/browser-fix-retry-variant-writing-output.txt`：变体 A 的用例移到了变体 B 之后，变体 B 的尝试次数由 3 变为 0，末尾仍为 `CONSOLE_ERRORS NONE`。
  - 更新 `app/browser-retry-variants-output.txt`：1-03 抽到的变体由「换事件名「下载案件材料」」变为「换日期范围」，1-06 抽到的变体由「委托进度查询」变为「当事人重复追问时的说明」，末尾仍为 `CONSOLE_CLEAN yes`。
- 源码、测试和项目文档本次没有变化。
- 更新 `README.md` 的「最近一次更新」。
- 本次只是同步，未做复核。阶段 1 仍待复核，不要称为阶段 1 完成。未部署。

## 2026-12-15 19:15 — 同步 followup 场景判定的修复、测试和浏览器核对

- 改动前备份：`/workspace/github-sync-backups/chengzhangyouxi/20261215-191525/`（副本在 8b8162b 时的完整内容，含 .git，256 个文件逐一核对一致）。
- 先执行 `git pull --ff-only`：已是最新。
- 从源目录 `/project` 同步（排除 node_modules、dist、密钥、.env、png/webp 截图；`app/public/icons/` 保留）：
  - 更新 `app/src/engine/writing.ts`：针对专家打回的 scene-span 第 1 项（退回交接 `handoffs/stage1-fix-retry-variant-followup-role.md`），变体 B 的 followup 场景改为要求「当事人重复追问」和「接待律师要得到或给出接上前面说明的回复」写在同一处（同一分句或相邻分句连在一起）；只写「接待律师在当事人」「面对当事人」「要回复」「要说明」不算场景。
  - 更新 `app/tests/retry-variants.test.ts`：新增用例「followup scene needs party repeating and a connected reply in one place」，覆盖专家点名的五句和邻近写法。
  - 更新 `app/test-output.txt`：记录 13 个测试文件、227 项通过。
  - 新增 `app/scripts/browser-fix-retry-variant-followup-role.mjs` 和 `app/browser-fix-retry-variant-followup-role-output.txt`：浏览器核对脚本及其输出。该输出末尾为 `PASS false`，其中 EXPECT 期望 A5、B1–B4 为 false，GOT 记录为 true。
- 更新 `README.md` 的「最近一次更新」。
- 本次只是同步，未做复核。阶段 1 仍待复核，不要称为阶段 1 完成。未部署。

## 2026-12-15 19:08 — 记录专家打回 scene-span 第 1 项，并加入退回交接

- 改动前备份：`/workspace/github-sync-backups/chengzhangyouxi/20261215-190721/`（副本在 e6451ae 时的完整内容，含 .git）。
- 先执行 `git pull --ff-only`：已是最新。
- 专家复核 `/project/reviews/stage1-expert-recheck-scene-span.md`：第 1 项未通过，第 2、3、4、5 项通过，B4 这次通过。
- 制作人独立核对确认第 1 项成立：变体 B 上专家点名的五句补上合格后文后，`writingMastery` 仍判为掌握。`writing.ts` 仍为 2026-12-15 18:34:22，没有改代码。
- 从源目录 `/project` 同步：
  - 新增 `handoffs/stage1-fix-retry-variant-followup-role.md`（退回工程师的交接）。
  - 新增 `reviews/stage1-expert-recheck-scene-span.md`（专家复核记录）。
  - 更新 `STATUS.md`、`DECISIONS.md`，写明专家打回第 1 项、B4 这次通过、仍待复核。
- 更新 `README.md` 的「最近一次更新」。
- 阶段 1 仍待复核，不要称为阶段 1 完成。未部署。

## 2026-12-15 19:01 — 核对并标明 Kent 的原始设定与关卡清单

- Kent 要求把最初给出的设定、关卡清单等全部详细内容同步到线上。
- 改动前备份：`/workspace/github-sync-backups/chengzhangyouxi/20261215-190150/`（副本在 f40d719 时的完整内容，含 .git）。
- 先执行 `git pull --ff-only`：已是最新。
- 找到的原始材料：
  - 2026-12-13 原始项目设定：`/project/BRIEF-v1-2026-12-13.md`
  - 2026-12-14 修订设定：`/project/BRIEF.md`
  - 关卡清单原文：`/project/curriculum/LEVELS.md`
  - Kent 2026-12-14 的后续短指示（批准阶段 0、用清澜、不做电商、必须是互联网 AI 垂类应用、可以定一个垂类）：原话记录在 `DECISIONS.md`。
- 核对结果：三份原文在库里的内容与源目录逐字节一致（sha256：BRIEF-v1 `6fb7b0da252a…`，BRIEF `e4a27cefa242…`，LEVELS `1a3e0ccfea63…`）。`LEVELS.md` 的哈希前 12 位与 2026-12-14 评审记录一致，说明没有被改写。没有新建 `original/` 副本。
- 源目录 `/project` 与本库对比：排除 png/webp 测试截图后，没有尚未同步的文件，内容也没有差异。
- 更新 `README.md`：新增「原始设定与关卡清单」一节，列出原文位置链接；更新「最近一次更新」。
- 对话记录本次无法检索，原文是否完整只能根据已保存的文件判断。
- 未部署。

## 2026-12-15 18:58 — 补齐更新规则

- 按 Kent 的要求补齐：每次更新必须有备份、必须写更新记录、必须用 git、必须更新 README。
- 改动前备份：`/workspace/github-sync-backups/chengzhangyouxi/20261215-185822/`（副本在 ddb9fd9 时的完整内容，含 .git）。
- 先执行 `git pull --ff-only`：已是最新。
- 核对源目录 `/project` 与本副本：排除 node_modules、dist、密钥、.env、png/webp 截图后没有新的内容变化，项目文件未改动。`app/public/icons/` 两个图标仍在。
- 新增本文件 `CHANGELOG.md`。
- 更新 `README.md`：由原来只有一行「# chengzhangyouxi」改为包含项目说明、当前状态（阶段 1 仍待复核，不要称为阶段 1 完成）、目录、本机打开方式、测试、更新规则和最近一次更新。
- 未部署。

## 2026-12-15 18:55 — 首次同步

- 提交 `ddb9fd9`（2026-12-15 18:55:31）：Add AI product manager growth game project files。
- 内容：把 AI 产品经理成长游戏从 `/project` 同步到本库，共 252 个文件，包括 `app/`（实现、测试、浏览器核对输出、`app/public/` 本地资源与图标）、`BRIEF.md`、`STATUS.md`、`DECISIONS.md`、`curriculum/`、`design/`、`handoffs/`、`qa/`、`reviews/` 等。未包含 `node_modules/`、`dist/` 和 png/webp 截图。
- 之前 GitHub 的初始提交 `36c1b39`（2026-12-15 18:47:15）只有一行 README「# chengzhangyouxi」。
- 这次首次同步当时没有做备份、没有写更新记录，README 也没有更新；已在上面的补齐中处理。

## 2026-12-20 20:09（Asia/Shanghai）
- 同步内容：将 AI 产品经理成长游戏源目录迁至持久路径 `/workspace/project/`；同步试玩测试复核报告（`qa/stage1-playtest-recheck-followup-role.md`）、R-1 至 R-4 退回交接与试玩复核交接、`STATUS.md`、`DECISIONS.md`，以及工程师 R-1 至 R-4 修复（`rewriteJudge.ts`、`slice.json`、`main.ts`、`writing.ts`、新增与更新单元测试、`STAGE1-NOTES.md`、浏览器回归脚本与输出，14 个测试文件 281 项通过，新构建 `assets/index-6C8GoQmL.js`）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261220-200957/`。
- 状态：阶段 1 仍待试玩复核 R-1 至 R-4，未部署公网。

## 2026-12-20 20:20（Asia/Shanghai）
- 同步内容：新增试玩测试 R-1 至 R-4 复核通过报告（`qa/stage1-playtest-recheck-r1-r4.md`，构建 `assets/index-6C8GoQmL.js`），更新 `STATUS.md` 与 `DECISIONS.md`，准备向 Kent 呈交阶段 1 验收门。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261220-202013/`。
- 状态：阶段 1 验收门待 Kent 批复，未部署公网。

## 2026-12-21 15:32（Asia/Shanghai）
- 同步内容：记录 Kent 批准阶段 1 验收门并直接启动阶段 2 的三项拍板（`STATUS.md`、`DECISIONS.md`），新增阶段 2 单元 1 课程、设计与工程底座三份开工交接文件（`handoffs/stage2-unit1-curriculum.md`、`handoffs/stage2-unit1-design.md`、`handoffs/stage2-eng-prep.md`）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-153202/`。
- 状态：阶段 1 已获 Kent 批准，阶段 2 单元 1 已开工，未部署公网。

## 2026-12-21 15:39（Asia/Shanghai）
- 同步内容：同步阶段 2 单元 1 课程题库（`curriculum/stage2-unit1-items.md`）、流程设计（`design/stage2-unit1-flow.md`）、专家评审交接（`handoffs/stage2-unit1-expert-review.md`）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-153906/`。
- 状态：阶段 2 单元 1 课程与设计已送专家评审，工程底座准备中，未部署公网。

## 2026-12-21 15:45（Asia/Shanghai）
- 同步内容：同步专家评审阶段 2 单元 1 第 1 轮报告（`reviews/stage2-unit1-review.md`）、制作人 4 项口径裁定（`DECISIONS.md`、`STATUS.md`），以及课程与设计两份修订交接（`handoffs/stage2-unit1-fix-curriculum.md`、`handoffs/stage2-unit1-fix-design.md`）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-154551/`。
- 状态：阶段 2 单元 1 课程与设计按专家意见修订中，未部署公网。

## 2026-12-21 15:47（Asia/Shanghai）
- 同步内容：同步工程师阶段 2 底座与 E4 修复交付（`app/STAGE2-PREP.md`、6 单元/跳级底座代码、301 项单测与 48 + 110 项浏览器验证报告）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-154701/`。
- 状态：阶段 2 底座与 E4 修复已完成（0 报错、0 404），单元 1 课程与设计按专家意见修订中，未部署公网。

## 2026-12-21 15:49（Asia/Shanghai）
- 同步内容：同步游戏设计师修订后的 `design/stage2-unit1-flow.md`（落实 D-1 至 D-6 及制作人 4 项口径裁定，待专家第 2 轮复核）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-154908/`。
- 状态：等待课程设计师交回 `curriculum/stage2-unit1-items.md` 修订稿后一并送专家评审复核；未部署公网。

## 2026-12-21 15:53（Asia/Shanghai）
- 同步内容：同步课程设计师修订后的 `curriculum/stage2-unit1-items.md`（落实 C-1 至 C-8、补齐 U1-SKIP-B 完整重考套）、专家第 2 轮复核交接 `handoffs/stage2-unit1-expert-recheck.md` 及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-155338/`。
- 状态：阶段 2 单元 1 课程与设计修订稿已齐备，进入专家评审第 2 轮复核；未部署公网。

## 2026-12-21 15:57（Asia/Shanghai）
- 同步内容：同步专家评审第 2 轮通过报告（`reviews/stage2-unit1-review-r2.md`）、单元 1 工程实现交接（`handoffs/stage2-unit1-eng.md`）、单元 2 课程与设计启动交接（`handoffs/stage2-unit2-curriculum.md`、`handoffs/stage2-unit2-design.md`）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-155736/`。
- 状态：阶段 2 单元 1 放行进入工程实现，同时并行启动单元 2（1-07 至 1-12 + U2-SKIP）课程与设计；未部署公网。

## 2026-12-21 16:03（Asia/Shanghai）
- 同步内容：同步游戏设计师交付的阶段 2 单元 2 流程设计（`design/stage2-unit2-flow.md`，待专家评审）及顺手清理后的 `design/stage2-unit1-flow.md`（S-1 至 S-5）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-160338/`。
- 状态：等待课程设计师交回单元 2 题库后一并送专家评审，同时工程师正在实现单元 1；未部署公网。

## 2026-12-21 16:09（Asia/Shanghai）
- 同步内容：同步课程设计师交付的阶段 2 单元 2 题库（`curriculum/stage2-unit2-items.md`，24 题含 U2-SKIP 首套与套 B）、单元 2 专家评审交接（`handoffs/stage2-unit2-expert-review.md`）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-160933/`。
- 状态：阶段 2 单元 2 进入专家评审第 1 轮，同时工程师正在实现单元 1；未部署公网。

## 2026-12-21 16:18（Asia/Shanghai）
- 同步内容：同步工程师阶段 2 单元 1 完整工程实现（`app/STAGE2-UNIT1.md`、`unit1-new.json`、`migration.ts`、`skipGrading.ts`、`unit1Views.ts`、322 项单测与 36 项 E2E 验证报告）、试玩交接（`handoffs/stage2-unit1-playtest.md`）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-161849/`。
- 状态：阶段 2 单元 1 已进入试玩测试实机复核，单元 2 正在专家评审第 1 轮；未部署公网。

## 2026-12-21 16:20（Asia/Shanghai）
- 同步内容：同步专家评审阶段 2 单元 2 第 1 轮报告（`reviews/stage2-unit2-review.md`）、制作人裁定（`DECISIONS.md`、`STATUS.md`）及课程与设计修订交接（`handoffs/stage2-unit2-fix-curriculum.md`、`handoffs/stage2-unit2-fix-design.md`）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-162027/`。
- 状态：阶段 2 单元 2 仅 4 处必改项退回修订中，试玩测试正在实机复核单元 1；未部署公网。

## 2026-12-21 16:22（Asia/Shanghai）
- 同步内容：同步游戏设计师修订后的 `design/stage2-unit2-flow.md`（落实 U2-D-1、U2-D-2、U2-D-S1 及第 7 节已裁定规则记录，待专家复核）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-162246/`。
- 状态：等待课程设计师交回单元 2 修订稿后一并送专家第 2 轮复核；试玩测试实机复核单元 1 中；未部署公网。

## 2026-12-21 16:27（Asia/Shanghai）
- 同步内容：同步课程设计师修订后的 `curriculum/stage2-unit2-items.md`（落实 U2-C-1、U2-C-2 与 S1..S3）、单元 2 专家第 2 轮复核交接（`handoffs/stage2-unit2-expert-recheck.md`）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-162747/`。
- 状态：阶段 2 单元 2 进入专家评审第 2 轮复核；试玩测试实机复核单元 1 中；未部署公网。

## 2026-12-21 16:30（Asia/Shanghai）
- 同步内容：同步专家评审单元 2 第 2 轮通过报告（`reviews/stage2-unit2-review-r2.md`）、单元 2 工程交接（`handoffs/stage2-unit2-eng.md`）、单元 3 课程与设计启动交接（`handoffs/stage2-unit3-curriculum.md`、`handoffs/stage2-unit3-design.md`）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-163029/`。
- 状态：阶段 2 单元 2 放行进入工程实现，同时并行启动单元 3（1-13 至 1-18 + U3-SKIP）课程与设计，试玩测试实机复核单元 1 中；未部署公网。

## 2026-12-21 16:34（Asia/Shanghai）
- 同步内容：同步游戏设计师交付的阶段 2 单元 3 流程设计（`design/stage2-unit3-flow.md`，待专家评审）。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-163424/`。
- 状态：等待课程设计师交回单元 3 题库后一并送专家评审；同时试玩测试实机复核单元 1、工程师实现单元 2 中；未部署公网。

## 2026-12-21 16:36（Asia/Shanghai）
- 同步内容：同步试玩测试阶段 2 单元 1 实机报告（`qa/stage2-unit1-playtest.md`，结论：通过，0 阻断、0 报错、0 404）及 `STATUS.md`。
- 备份位置：`/workspace/github-sync-backups/chengzhangyouxi/20261221-163639/`。
- 状态：阶段 2 单元 1 闭环通过（专家评审 + 工程实现 + 实机试玩）；工程师实现单元 2 中，单元 3 题库编写中；未部署公网。
