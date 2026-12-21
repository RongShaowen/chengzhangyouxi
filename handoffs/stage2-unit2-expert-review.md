# 阶段 2 单元 2 专家评审交接（第 1 轮）

时间：2026-12-21 16:10（Asia/Shanghai）
状态：课程设计师与游戏设计师均已交付阶段 2 单元 2（用数据说话：1-07 至 1-12 + U2-SKIP 首套与重考套 B），现合并送交专家评审。

待评审文件：
1. `/workspace/project/curriculum/stage2-unit2-items.md`（24 题：1-07..1-12 各 1 正 + 2 变体，及 U2-SKIP + U2-SKIP-B 各 SQL/决策/Python 3 题）
2. `/workspace/project/design/stage2-unit2-flow.md`（剧情衔接、按序号解锁、按关数值结算与跳级补差、阶段 1 切片已掌握 1-12 兼容、U2-SKIP 首套/套 B 兜底、Python 题 Pyodide/Worker 交互）

核对基准：
- `/workspace/project/BRIEF.md`、`/workspace/project/curriculum/LEVELS.md`、`/workspace/project/DECISIONS.md`
- `/workspace/project/app/src/`（核对 1-12 切片兼容、跳级存储结构与 Pyodide 现有实现）

要对方做（只改 `/workspace/project/reviews/`）：
1. 按 CPO、数据分析师、Python 工程师、AI 工程师四视角核对内容专业性与业务一致性（清澜科技 / 清澜助手 / 律所场景，零旧词）。
2. 独立用 `sqlite3` 实测全部 11 道 SQL 题（参考解、典型错解、省略 `ORDER BY` 检验），独立用 `python3` 实测全部 5 道 Python 题（参考解、边界用例、典型错解），独立脚本检验全部 8 道决策题“每步选最长选项”得分 `< 4/5`。
3. 核对两份文档的口径一致性（1-12 切片兼容与数值不重复计算、按关结算不扣现金、U2-SKIP 重考保留与套 B 兜底、第 7 节登记项 1-12 C2 差异给出建议）。
4. 输出 `/workspace/project/reviews/stage2-unit2-review.md`，给出明确结论（「通过」或「需修改」），列出必改项与建议项。

完成标准：
- 保存 `/workspace/project/reviews/stage2-unit2-review.md` 并附实测结果；不改代码，不部署公网，不称为阶段 2 完成。
