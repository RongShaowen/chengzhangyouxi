# 阶段 2 单元 1 工程实现交付说明

时间：2026-12-21（Asia/Shanghai）  
状态：**待专家/试玩复核**（不称为阶段 2 完成；未部署公网，本机预览仅监听 `127.0.0.1:5173`）  
依据交接：`/workspace/project/handoffs/stage2-unit1-eng.md`  
依据输入：
- `/workspace/project/curriculum/stage2-unit1-items.md`
- `/workspace/project/design/stage2-unit1-flow.md`
- `/workspace/project/reviews/stage2-unit1-review-r2.md`

---

## 一、改动与新增文件清单（仅限 `/workspace/project/app/`）

### 新增文件
- `/workspace/project/app/src/content/unit1-new.json`：严格按 `stage2-unit1-items.md` 录入 `1-02`（决策）、`1-04`（SQL）、`1-05`（SQL）各 1 道正题 + 2 道同目标变体题，含隐藏判题行、三级提示、三段反馈及剧情衔接文案。
- `/workspace/project/app/src/engine/migration.ts`：落实 `stage2-unit1-flow.md` 第 2 节阶段 1 存档自动迁移与一次性说明文案。
- `/workspace/project/app/src/engine/skipGrading.ts`：落实 `1-02` / `1-04` / `1-05` 按关数值结算（不逐题累加、不扣现金）、5 步决策评分（≥4/5）、跳级 SQL 数字局限说明检查（`1.B.2`）、跳级写作自评判定（显式标明「这是自评，尚未独立核对」）与 `U1-SKIP` / `U1-SKIP-B` 判题器。
- `/workspace/project/app/src/ui/unit1Views.ts`：实现 `1-02`、`1-04`、`1-05` 关卡界面与 `U1-SKIP`（首套 + 重考套 B）跳级测验完整交互界面。
- `/workspace/project/app/tests/stage2-unit1.test.ts`：阶段 2 单元 1 专项单元测试（21 项测试，覆盖全部 8 道 SQL 题参考解 + 30 个典型错解、5 套决策题与按关结算、2 套跳级写作题与自评口径、阶段 1 自动迁移与旧文件导入迁移、跳级同轮重考保留与套 B 切换及导出导入往返）。
- `/workspace/project/app/scripts/browser-stage2-unit1.mjs`：无头浏览器 Playwright 端到端回归脚本。
- `/workspace/project/app/STAGE2-UNIT1.md`：本交付说明。

### 修改文件
- `/workspace/project/app/src/content/skip-tests.json`：登记评审通过的 `U1-SKIP` 首套（`U1-SKIP-1/2/3`）与重考套 B（`U1-SKIP-B1/B2/B3`）。
- `/workspace/project/app/src/content/registry.ts`：将 `unit1-new.json` 合并登记进 `LEVEL_CONTENT`，新增 `UNIT1_LEVELS` 与 `isUnitDelivered`，并在 `getReviewedSkipQuiz` 返回 `retakeQuestions` 与 `summaryStory`。
- `/workspace/project/app/src/types.ts`：新增 `LevelProgress.masteredAt`、`baselineMetrics`、`settledOnMastery`，以及 `ProgressState.migration`、`unit1StartMetrics`；新玩家默认按阶段 2 结构初始化并写入 `migration.stage2Unit1Done = true`。
- `/workspace/project/app/src/engine/sqlJudge.ts`：新增通用建表 `createTableDb`；`resultsMatch` 新增 `orderSensitive` 选项（默认不计行序，排序题开启严格行序比对）；新增 `evaluateSqlItem` 双跑样例与隐含判题行，拒绝不写 `ORDER BY` 等错解并返回三段反馈。
- `/workspace/project/app/src/engine/chapterUnlock.ts` & `/workspace/project/app/src/engine/unlock.ts`：恢复单元 1 按序号顺序解锁（`1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06`）；未整单元交付的单元 2 标为 `not-delivered`，老存档中 `1-12` 已掌握记录予以保留但不使单元 2 完成或开放；新增 `chapterProgressCount` 仅统计 `1-01..1-36`（排除 `levels["review"]`）。
- `/workspace/project/app/src/engine/skipTest.ts`：新增 `startSkipRetake`、`getActiveSkipQuestions`、`findSkipQuestion` 与 `activeQuestionMap` / `carriedOver` 字段，统一存于 `skipTests["U1-SKIP"]` 结构内；同一轮重考保留已达标题型、未达标题型切换套 B，若套 B 仍未达标则安全切回首套不致卡死。
- `/workspace/project/app/src/engine/store.ts` & `/workspace/project/app/src/engine/progressIO.ts`：启动读取与旧文件导入统一走 `migrateStage1Progress` 自动迁移；导出/导入校验兼容并无损保留 `activeQuestionMap`、`carriedOver`、`migration`、`masteredAt` 等字段。
- `/workspace/project/app/src/engine/retry.ts`：新增 `VARIANTS_102`、`VARIANTS_104`、`VARIANTS_105`，保留既有 `1-01/1-03/1-06/1-12` 变体抽取逻辑不变。
- `/workspace/project/app/src/main.ts`：接入单元 1 完整侧栏导航与 `U1-SKIP` 入口、`第 1 章 X / 36 关` 进度显示、一次性迁移提示条、按关基线结算与跳级指标汇总结算，完整保留 `1-01/1-03/1-06/1-12/D0/review` 既有功能与判题边界。
- `/workspace/project/app/tests/unlock.test.ts` & `/workspace/project/app/tests/stage2-prep.test.ts`：将原阶段 1 切片跳跃解锁（`1-01 → 1-03`）及「单元 1 尚未交付 / U1-SKIP 未开放」的旧断言更新为阶段 2 单元 1 顺序解锁与 U1-SKIP 已开放口径；**未放松任何既有内容判题边界（1-01、1-03、1-06、1-12、B4、R-1 至 R-4、P-1 至 P-8）**。

---

## 二、关键机制落实核对

1. **`sqlJudge.ts` 严格行序比对**：
   - `1-05`（正题 / 变体 A / 变体 B）、`U1-SKIP-2`、`U1-SKIP-B2` 均开启 `orderSensitive: true`；不写 `ORDER BY` 时在样例与隐含合集均被拒绝并给出三段反馈。
   - 不要求排序的题目（`1-03`、`1-04` 正题 / A / B、`D0` 等）保持行序无关比对。
2. **`chapterUnlock.ts` 按序号解锁 + 阶段 1 存档自动迁移**：
   - 单元 1 严格按 `1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06` 顺序解锁；老存档仅掌握 `1-01`、`1-03` 时，`1-02` 可进入、`1-04` 仍锁定直至 `1-02` 掌握。
   - 沿用 IndexedDB 键 `qinglan-pm-stage1-progress`，掌握只看 `levels[id].mastered`，保留 `usedHint3OnMasteryAttempt`、`levels["review"]`（不计入 `X / 36`）、所有草稿与复习/诊断记录，补建缺失关，无掌握日期时以迁移日补齐 `masteredAt`（不用 `updatedAt`），写入 `schemaVersion = 2` 与一次性标记 `migration.stage2Unit1Done = true`，且旧阶段 1 导出文件导入走同一套迁移。
3. **跳级重考保留、套 B 切换与导出导入无损**：
   - 全程无提示、无 AI 帮助，支持随时保存草稿与离开续做。
   - 同一轮重考保留已达标题型（结果页与题卡明确标出「沿用此前达标记录（第 X 次作答）」），未达标题型切换至 `U1-SKIP-B`；若套 B 仍有未达标，再重考安全切回首套不致卡死。
   - 所有重考与套 B 状态统一存于 `skipTests["U1-SKIP"]` 内，`progressIO.ts` 导出/导入往返无损。
4. **1-02 按关结算与自评口径**：
   - `1-02` 按整关基线结算（A: 信任 +2；B: 信任 +1；C1: 信任 -1；C2: 技术债 +2；D: 0），不逐题累加、不扣现金；全 A 单元 1 末值与跳级汇总结算均为信任 68、士气 67、技术债 30、用户 1200、收入 8、现金 18。
   - `U1-SKIP-3` 与 `U1-SKIP-B3` 界面与判题结果均明确标示「这是自评，尚未独立核对」。

---

## 三、验证结果与证据路径

### 1. 单元测试（`npx vitest run`）
- 结果：**16 个测试文件全部通过，322 / 322 项测试通过（0 失败）**。
- 专项覆盖统计：
  - 单元 1 全部 **8 道 SQL 题**（1-04 正/A/B、1-05 正/A/B、U1-SKIP-2、U1-SKIP-B2）参考解 **8 / 8 通过**；
  - 全部 **30 个典型错解**（含 5 道排序题不写 `ORDER BY`）**30 / 30 被拒绝**并给出三段反馈；
  - 阶段 1 既有 13 个测试文件（`playtest-writing` 139 项、`playtest-r1-r4` 54 项、`rewrite` 41 项、`retry-variants` 23 项等）全部零回退通过。
- 输出路径：`/workspace/project/app/test-output.txt`

### 2. 构建与本机预览（仅监听 `127.0.0.1:5173`，未部署公网）
- `npm run build`（`tsc --noEmit && vite build`）：成功，0 错误。
- 新构建脚本名：`assets/index-YSNJ_Uge.js`（样式 `assets/index-S2GFOBHE.css`）。
- 本机预览核对（`http://127.0.0.1:5173/`）：
  - `GET /` → `HTTP/1.1 200 OK`，引用 `assets/index-YSNJ_Uge.js`；
  - `GET /favicon.ico` → `HTTP/1.1 200 OK`。

### 3. 无头浏览器 Playwright E2E 验证
- 命令：`node scripts/browser-stage2-unit1.mjs`
- 结果：**36 / 36 项检查全部通过（fails=0），全程 0 控制台报错、0 页面异常、0 个 HTTP 404 / >=400**。
- 覆盖场景：单元 1 顺序解锁（1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06）、1-02 错解拒答与变体重试掌握（现金仍为 18）、1-04 错解拒答与参考解掌握、1-05 不写 ORDER BY 被拒与写 ORDER BY 通过、U1-SKIP 无提示/离开续做/部分达标重考保留已达标题型并切换套 B2/全达标通过与指标汇总结算（信任 68、士气 67、现金 18）、阶段 1 旧导出导入自动迁移（一次性说明条、3/36 排除 review、单元 2 保留 1-12 但仍标尚未交付）。
- 日志路径：`/workspace/project/app/browser-stage2-unit1-output.txt`
- 截图路径（`/workspace/project/app/e2e-stage2-unit1/`）：
  - `01-102-mastered.png`
  - `02-104-mastered.png`
  - `03-105-mastered.png`
  - `04-skip-partial-fail.png`
  - `05-skip-retake-b.png`
  - `06-skip-passed.png`
  - `07-legacy-migration.png`

---

**状态：待专家/试玩复核。不称为阶段 2 完成，未部署公网。**
