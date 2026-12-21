# 阶段 2 单元 1 专家评审交接：核对课程题库与流程设计

时间：2026-12-21 15:39（Asia/Shanghai）
依据文件：
- /workspace/project/BRIEF.md
- /workspace/project/curriculum/LEVELS.md
- /workspace/project/curriculum/chapter-1-levels.md
- /workspace/project/design/game-design.md

待评审交付物：
1. 课程题库：`/workspace/project/curriculum/stage2-unit1-items.md`（1-02、1-04、1-05 各 1 正题 + 2 变体，及单元 1 跳级测验 U1-SKIP）
2. 流程设计：`/workspace/project/design/stage2-unit1-flow.md`（第 1 章 6 单元导航与解锁框架、单元 1 串联剧情与数值反馈、跳级测验交互规范）

要对方做（只改 `/workspace/project/reviews/`，不出题，只评审）：
按 CPO、数据分析师、Python 工程师、AI 工程师的标准逐项核对上述两份文件，重点核对：
1. **课程准确性与验收线**：
   - `1-02`（决策）、`1-04`（SQL）、`1-05`（SQL）是否严格对应 `chapter-1-levels.md` 目标、保持 1 正题 + 2 变体且不改关卡数与题型配比；
   - 7 道 SQL 题（1-04 正+2变、1-05 正+2变、U1-SKIP SQL）的参考解与至少 2 个典型错解在样例数据与隐含判题行上是否确实通过前者、拒绝后者，逻辑与 SQL 语义是否无误；
   - 1-02 不同选择是否有不同后果与三段反馈，三级提示是否不泄露答案；
   - U1-SKIP 是否覆盖单元 1 目标且同时包含决策、SQL、写作三种题型、无提示、通过标准清晰，通过后内容仍进 1/3/7/21 天复习。
2. **设计与课程对齐（含 `stage2-unit1-flow.md` 第 7 节的 4 处待定夺项）**：
   - 1-02 情境表述与 `game-design.md` 6.5 节的口径统一；
   - 跳级测验未通过重试是否保留已达标题型；
   - 后测是否在 Boss 1 ≥80% 后开放；
   - 新增 +1/-1 数值幅度提案是否合理；
   - 阶段 1 切片存档迁移与未交付单元防混淆逻辑是否闭环。
3. **设定与约束**：全程是否保持清澜科技 / 清澜助手（面向律所的互联网 AI 法律助手）设定，无废弃词，事实有来源和日期。

完成标准：
- 结论写入 `/workspace/project/reviews/stage2-unit1-review.md`，明确给出「通过」或「需修改」及逐条可执行问题（如有）。
- 不称为阶段 2 完成，不部署公网；写完回复文件路径。
