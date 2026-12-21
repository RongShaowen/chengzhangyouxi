# 阶段 2 单元 1 工程实现交接

时间：2026-12-21 15:57（Asia/Shanghai）
前置条件：专家评审第 2 轮已出具「通过」（`/workspace/project/reviews/stage2-unit1-review-r2.md`）。

输入文件：
- 课程题库：`/workspace/project/curriculum/stage2-unit1-items.md`（1-02、1-04、1-05 各 1 正题 + 2 变体，及 U1-SKIP 首套 + U1-SKIP-B 重考套）
- 设计流程：`/workspace/project/design/stage2-unit1-flow.md`（6 单元总览、存档迁移第 2 节、单元 1 剧情与按关数值结算、跳级交互与重考保留规则）
- 专家复核：`/workspace/project/reviews/stage2-unit1-review-r2.md`（含第五节工程提示）

要对方做（只改 `/workspace/project/app/`）：
1. **接入单元 1 完整内容**：
   - 将 `1-02`（决策）、`1-04`（SQL）、`1-05`（SQL）各 1 正题 + 2 变体，与既有 `1-01`、`1-03`、`1-06` 组成完整的单元 1（6 关，每关 1 正题 + 2 变体）。
   - 将 `U1-SKIP`（首套 3 题型：决策 + SQL + 写作）与 `U1-SKIP-B`（重考套 3 题型：决策 + SQL + 写作）接入跳级登记表与引擎。
2. **落实专家复核提示的三项关键机制**：
   - **`sqlJudge.ts` 支持按顺序比对**：对要求 `ORDER BY` 的题目（如 1-05 正题/变体 A/B、U1-SKIP-2、U1-SKIP-B2）开启严格行序比对，确保不写 `ORDER BY` 会被判错并给出三段反馈；不影响不要求排序的题目。
   - **`chapterUnlock.ts` 恢复按序号解锁**：单元 1 关卡按 `1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06` 顺序解锁（不再沿用阶段 1 切片的 `1-01 → 1-03` 跳跃规则），并落实 `stage2-unit1-flow.md` 第 2 节的阶段 1 存档自动迁移（`qinglan-pm-stage1-progress`、`levels[id].mastered`、`usedHint3OnMasteryAttempt`、补建缺失关、排除 `levels["review"]` 虚拟键、保留原有草稿/复习/诊断字段、`schemaVersion = 2`、一次性迁移标记 `migration.stage2Unit1Done`、无掌握日期时以迁移日补 `masteredAt`，且旧阶段 1 导出文件导入也走同一套迁移）。
   - **跳级重考保留与导入校验**：同一轮重考保留已达标题型，未达标题型切换至 `U1-SKIP-B` 新题，结果页明确展示哪些题型沿用了此前达标记录，三种题型全部达标才记为单元 1 完成；若套 B 仍有题型未达标，重考时可安全切回首套或重置本轮不致卡死；将套 B 记录统一存于 `skipTests["U1-SKIP"]` 结构内（或在 `progressIO.ts` 导入校验白名单中明确放行），确保导出/导入往返无损。
3. **1-02 结算与自评口径**：
   - 1-02 按关结算（不逐题累加、不扣现金），单元 1 末数值与 `stage2-unit1-flow.md` 第 4.5 / 5.8 节一致。
   - 跳级写作题（U1-SKIP-3、U1-SKIP-B3）与写作自评兜底明确显示「这是自评，尚未独立核对」。
4. **测试、构建与本机预览**：
   - 新增单元测试覆盖：单元 1 全部 8 道 SQL 题（含 U1-SKIP-B2）的参考解全过 + 全部 30 个典型错解（含不写 ORDER BY）被拒；1-02 与跳级决策题判分；阶段 1 存档自动迁移与旧文件导入迁移；跳级同一轮重考保留已达标题型并切换套 B。
   - 跑通 `npx vitest run`、`npm run build`，刷新仅监听 `127.0.0.1:5173` 的本机预览，并跑无头浏览器端到端检查（0 控制台报错、0 个 404）。
   - 写入交付说明 `/workspace/project/app/STAGE2-UNIT1.md`。

完成标准：
- `npx vitest run` 全通过、构建成功、本机 `http://127.0.0.1:5173/` 可运行、浏览器验证 0 报错/0 404。
- 回复已改文件清单与验证结果路径，标明「待专家/试玩复核」；不称为阶段 2 完成，不部署公网。
