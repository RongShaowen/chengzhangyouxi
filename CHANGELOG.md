# 更新记录（CHANGELOG）

时间均为 Asia/Shanghai（UTC+8）。

## 2026-12-16 00:30 — 全切片断网复核、构建产物移出版本库、本次备份

- 备份：`/workspace/github-sync-backups/chengzhangyouxi/backup-20261216-001812.tar.gz`（改动前工作区，排除 `node_modules` 与 `app/dist`，约 17MB）。
- 新增 `app/scripts/browser-offline-all-levels.mjs` 及输出 `app/browser-offline-all-levels-output.txt`：
  - 在线依次掌握 1-01 → 1-03 → 1-06 → 1-12（1-12 首次运行时拉取 Pyodide 并写入运行时缓存）。
  - 断网刷新后重新进入 1-12，先交错误代码 `result = []`，得到反馈「返回结果不符合要求。得到：[]」；再交参考解，得到「列表收齐，三类字段分开，空条目正确保留」。这证明断网下 Pyodide 仍在本机运行并判题，不是读取上次的旧反馈。
  - 缓存共 16 条，其中 `/pyodide/` 5 条、`/sqljs/` 4 条；全程控制台零报错。
- 版本库：新增 `.gitignore`（`app/node_modules/`、`app/dist/`），并用 `git rm -r --cached app/dist` 把之前自动存档带进来的构建产物移出版本库（本机文件保留，预览仍可用）。这与 README「本库不包含 `node_modules/`、`dist/`」一致。
- 文档：README「最近一次更新」补本次内容；本文件记录本次改动。
- 验证：`npx vitest run` 14 个文件、292 项通过；`npm run build` 通过；全切片断网复核通过（证据见 `app/browser-offline-all-levels-output.txt`）。
- 状态仍是待复核，不要称为阶段 1 完成。未部署公网。

## 2026-12-16 00:25 — `writing.ts` 改为结构化判定项 + 可枚举反例（判定行为不变）

- 背景：1-03 局限说明和 1-06 作文的判定此前靠一轮轮追加正则与拒绝名单修边界，规则散在条件链里，新增要求只能继续往正则里塞短语。
- 改动：
  - `app/src/engine/writing.ts` 重写为三层：词表（`LIMITATION_SPECS`、`ESSAY_SPECS`）→ 判定项（`WRITING_RULES`：`limitation.answers_claim`、`limitation.explains_limit`、`essay.scene`、`essay.checkable`、`essay.assumption`、`essay.verify`、`essay.copy_guard`）→ 反例。
  - 局限说明改为分句角色模型：回答、重说否定、说明限制、补目的、噪声。只有说明限制的分句、且它前面的分句都不是噪声，才算说明限制。
  - 作文改为共用判定流水线（场景、完成标准、假设、验证办法、照搬正题），每题一张 `SceneSpec`（单分句条件与相邻分句条件），场景仍按分句判断。
  - 新增导出 `limitationRuleViolations`、`essayRuleViolations`、`WRITING_RULES` 等；原有 `limitationCoversQuestion`、`essayCoversRequirement`、`writingMastery`、`isValidEvidence` 的签名和返回值不变。
  - 新增 `app/tests/writing-contract.test.ts`（65 项）：反例表逐条登记题面、输入、应触发的判定项 id，覆盖 7 个判定项、3 个作文题和 2 个局限题；场景分句矩阵用 13 种分隔符枚举；另有一条清单测试要求新增判定项必须先在反例表登记，否则直接失败。
- 行为：无变化。改动前后用 esbuild 分别打包旧实现和新实现做差分：1,459 条文本（测试里的全部字符串 + `slice.json` + 分隔符/语序组合）× 5 种判定，共 15,390 次比较，0 差异；再用 20,000 条随机拼句 × 5 种判定，共 100,000 次比较，0 差异。
- 验证：`npx vitest run` 14 个文件、292 项通过（原 227 项全部保留通过，新增 65 项）；`npm run build`（`tsc --noEmit` + `vite build`）通过，产物 `dist/assets/index-v_IlKewc.js`（146.80 kB）；浏览器回归 `app/scripts/browser-offline-console.mjs` 仍为零控制台报错、断网可起页、断网下 1-01 与 1-03（含 sql.js 判题）走通。
- 未做专家评审和试玩复核，状态仍是待复核。不要称为阶段 1 完成。未部署公网。

## 2026-12-16 00:20 — 修复断网重开白屏与 favicon 404（E3、E4 相关的两个实测缺口）

- 起因：按验收清单 E3（缓存过的关卡断网可玩）和 E4（控制台零报错）实测当前构建，发现两处缺陷。此前 `STATUS.md` 只写「断网后完整走通未验证」，没有具体结论。
- 实测证据（修复前，生产构建 `dist/assets/index-B_-kS4Qc.js`，本机 `http://127.0.0.1:5173/`）：
  - 首次打开后断网刷新：页面空白，`body` 无文本。原因是 Service Worker 首次加载时还没接管页面，带哈希的 `assets/index-*.js`、`assets/index-*.css` 没有进入缓存，`PRECACHE` 里也没有它们。
  - 每次打开都有一条控制台报错：`Failed to load resource: 404`，URL 为 `favicon.ico`（`index.html` 没有声明图标）。
- 改动：
  - `app/index.html`：增加 `<link rel="icon" type="image/png" href="./icons/icon-192.png" />`，消除 favicon 404。
  - `app/public/sw.js`：缓存版本由 `qinglan-stage1-v3` 升为 `qinglan-stage1-v4`；安装时先缓存原有 `PRECACHE`，再读一次 `index.html`，把其中引用的本地 `.js/.css/.png/...`（即带哈希的入口脚本和样式）一并写入缓存；离线时导航请求回退到缓存的 `index.html`，不再直接返回空页面。
- 验证：
  - `npx vitest run`：13 个文件、227 项通过（源码与测试未改，结果与修复前一致）。
  - `npx vite build`：通过，产物 `dist/assets/index-B_-kS4Qc.js`（147.10 kB）。`dist/index.html` 已含图标链接。
  - 新增浏览器核对脚本 `app/scripts/browser-offline-console.mjs` 及输出 `app/browser-offline-console-output.txt`：首次在线打开零控制台报错、零 4xx；`qinglan-stage1-v4` 缓存 11 条，含入口 JS、CSS 和图标；断网刷新页面正常起（`OFFLINE_RENDER true`）；断网状态下 1-01 改写判为已掌握、1-03 解锁，`sql.js` 仍在本地运行并给出「查询正确」反馈，1-03 已掌握。
  - 仍未验证：Pyodide 的 14MB 运行时没有预缓存，1-12 首次断网打开不可用，需先在线跑过一次（运行时缓存）后再断网；WCAG 2.2 AA、LCP/INP/CLS 仍未测。
- 本次是工程修复，未做专家评审和试玩复核，状态仍是待复核。不要称为阶段 1 完成。未部署公网。未提交、未推送。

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
