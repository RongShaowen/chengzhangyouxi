# 阶段 2 单元 2 工程实现交接

时间：2026-12-21 16:30（Asia/Shanghai）
前置条件：专家评审第 2 轮已出具「通过」（`/workspace/project/reviews/stage2-unit2-review-r2.md`）。

输入文件：
- 课程题库：`/workspace/project/curriculum/stage2-unit2-items.md`（24 题：1-07..1-12 各 1 正 + 2 变体，及 U2-SKIP + U2-SKIP-B）
- 流程设计：`/workspace/project/design/stage2-unit2-flow.md`（解锁衔接、阶段 1 切片 1-12 兼容、按关结算、U2-SKIP 套 B 兜底、Python 题 Pyodide/Worker 交互）
- 裁定与复核：`/workspace/project/DECISIONS.md`、`/workspace/project/reviews/stage2-unit2-review-r2.md`

要对方做（只改 `/workspace/project/app/`）：
1. **落实两项工程前置能力（`DECISIONS.md` 2026-12-21 16:21 第 5 条）**：
   - **`sqlJudge.ts` 支持多表建表/联表查询**：扩展支持多表 schema 与样例/隐含行（用于 `1-09` 正题/变体 A/B 两表 `JOIN`），并保持 `orderSensitive` 行序比对与单表题目向后兼容。
   - **`skipTest.ts` 统一套 B 失败兜底规则**：按 `stage2-unit2-flow.md` 4.6.2 节与制作人裁定，当套 B 仍有题型未达标时，本轮结束并引导回单元逐关学习，完成任意学习/练习/复习后可开启新一轮并重置保留记录（同时适用于 `U1-SKIP` 与 `U2-SKIP`，套 B 数据仍存于 `skipTests["U2-SKIP"]` 内部，兼容 `progressIO.ts` 白名单）。
2. **接入单元 2 完整 24 题与交互**：
   - 接入 `1-07`、`1-08`、`1-09`（SQL，含多表 `JOIN` 与行序敏感）、`1-10`、`1-11`（决策，按关结算不扣现金）、`1-12`（Python，复用既有 Pyodide Web Worker，补齐变体 A/B 及 `C2` 未处理空字符串 `信任 -1` 口径，确保阶段 1 切片已掌握 `1-12` 的存档保留「已掌握（阶段 1 切片保留）」且跳级补差目标为起点 `信任 +6 / 士气 +2`、不重复加分）。
   - 接入 `U2-SKIP` 与 `U2-SKIP-B`（SQL 须同时满足测试用例全过且行序敏感 + 一句话数字局限说明 `1.B.2` 合格；决策 `≥4/5`；Python 测试用例全过；无提示无 AI 帮助；同一轮重考保留已达标题型并切换套 B）。
   - 按 `stage2-unit2-flow.md` 落实单元 1 完成后解锁单元 2、单元内 `1-07 → 1-12` 按序号解锁。
3. **测试、构建与本机预览**：
   - 新增单元 2 专项测试覆盖：全部 11 道 SQL 参考解 11/11 通过 + 36 个典型错解与不写 `ORDER BY` 全部被拒；全部 5 道 Python 参考解 5/5 通过（含空列表与入参不可变）+ 13 个典型错解被拒；决策题与跳级 `1.B.2` 局限说明判定；阶段 1 切片已掌握 `1-12` 补差不重复计分；套 B 失败结束本轮与学习后重开。
   - 跑通 `npx vitest run`、`npm run build`，刷新仅监听 `127.0.0.1:5173` 的本机预览，跑 Playwright E2E 验证（0 报错、0 404）。
   - 写入交付说明 `/workspace/project/app/STAGE2-UNIT2.md`。

完成标准：
- `npx vitest run` 全通过、构建成功、本机 `http://127.0.0.1:5173/` 可运行、浏览器验证 0 报错/0 404，标明「待专家/试玩复核」；不称为阶段 2 完成，不部署公网。
