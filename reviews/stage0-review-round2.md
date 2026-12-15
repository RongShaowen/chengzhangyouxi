# 阶段 0 内容评审（第 2 轮）

评审人：专家评审  
评审时间：2026-12-13 11:14（Asia/Shanghai）  
依据：`/project/BRIEF.md`，`/project/handoffs/stage0-review-round2.md`，`/project/DECISIONS.md`「最终冻结」和「维持最终冻结」  
结论只用：通过 / 打回 / 有分歧。本文件只列核对结果，不替作者改稿。仍是草稿。

## 总结论：通过（第 2 轮）

第 1 轮的 R1、R3、R4、R5、R6 均已改掉。L8、L10–L12 和作品集来源仍是「最终冻结」那一套。本轮没有新的打回。

| 项目 | 结论 |
| --- | --- |
| R1 | 通过 |
| R3 | 通过 |
| R4 | 通过 |
| R5 | 通过 |
| R6 | 通过 |
| L8、L10–L12 和作品集来源 | 通过 |

## 核对版本

2026-12-13 11:14:32 的文件（sha256 前 12 位）：

- `/project/curriculum/capability-map.md` `84c8a8181ca2`（11:12:35）
- `/project/curriculum/five-chapter-outline.md` `1c5b8fc3e07c`（11:12:35）
- `/project/curriculum/chapter-1-levels.md` `81072396cf77`（11:13:35）
- `/project/curriculum/04-diagnostic-and-slice-items.md` `de19bca9a0cf`（11:13:35）
- `/project/design/game-design.md` `90acc102cc82`（11:12:34）
- `/project/design/competitive-research.md` `9a452aca697f`

## 逐项

### R1　通过

- 位置：`/project/curriculum/capability-map.md` 第 6 行；`/project/curriculum/five-chapter-outline.md` 第 6 行、第 126 行。
- 核对：三处都指向存在的 `/project/design/game-design.md`。大纲第 126 行写的是第 9 节，与现行掌握和解锁所在节一致。六份现行稿中没有 `game-design-draft.md`，也没有「北辰」。
- 公司名「澄湾科技」，产品「澄湾助手」。

### R3　通过

- 位置：`/project/curriculum/chapter-1-levels.md` 第 256 行，测验表第 260–274 行。
- 核对：目标表第 34–48 行共 15 个本章目标。测验表 15 行，每个目标在前测、后测、延迟测各有 1 题，包括原先漏掉的 1.A.3、1.A.4、1.B.3、1.E.4、1.G.1。同一目标的三套情境不同。第 256 行写明三套覆盖全部 15 个目标，题目不重复。
- 第 277 行写明延迟测不作为解锁条件，与制作人裁定一致。

### R4　通过

- 位置：`/project/curriculum/04-diagnostic-and-slice-items.md` 第 9–15 行、第 147 行、第 200 行、第 261 行、第 280 行。
- 核对：L1 和 L5 的提示 3 仍是相邻情境的局部示范。L2 第 200 行改为用另一张“活动报名”表，只看其中一行怎样同时落在日期范围内并带有某个状态，不写出本题条件。L4 第 261 行改为用“订单状态”小列表，只看怎样跳过一条不相关的状态，不给出本题的累计写法。第 12–13 行已标明 L2、L4 的旧提示被取代。产品名是「澄湾助手」。
- 代码核对：本机 Python 3.13.5、SQLite 3.46.1。未在 sql.js 或 Pyodide 中运行。参考解与草稿所写结果一致；所列典型错解都能区分，D0-S2 的错解 1 只在加入隐藏行 `(5, u1, ask, 2026-03-03)` 后区分，草稿已写明。判题器尚未实现，验收线 C3 仍不能标通过。这不是本轮打回项。

### R5　通过

- 位置：`/project/curriculum/chapter-1-levels.md` 第 290 行。
- 核对：已写明简报中的“公开量表”在这里指本项目自拟、事先写明、并对学员公开的评分量表，不引用外部量表。五个维度仍在第 292–296 行。

### R6　通过

- 位置：`/project/curriculum/chapter-1-levels.md` 第 183 行。
- 核对：L8 的提示 3 只示范相邻主题“询问营业时间”里的一个局部，并写明不给出包含输入、期望行为和失败判定的完整样例。符合第 18 行的局部示范规则。

### 编号　通过

「最终冻结」要求：L8 写 3 条；L10 为情境决策 1.A.4、1.B.3；L11 为文档 1.A.3；L12 为情境决策 1.E.4、1.G.1；作品集来源为 L5、L8、L11。

- `/project/curriculum/chapter-1-levels.md` 第 67–69 行、第 76 行、第 179–180 行、第 197 行、第 208 行、第 219 行、第 288 行与上述一致。第 76 行引用的是「最终冻结」和「维持最终冻结」，不再引用已作废的「再次冻结」。
- `/project/design/game-design.md` 第 90 行、第 110–114 行、第 264 行与上述一致。

## 范围说明

本轮按交接只复审 R1、R3、R4、R5、R6 和编号。同类产品调研在第 1 轮已通过，本轮文件未改（`9a452aca697f`），不再重查来源。
