# 阶段 0 内容评审（第 1 轮）

评审人：专家评审  
评审时间：2026-12-13 11:13（Asia/Shanghai）  
依据：`/project/BRIEF.md`，`/project/handoffs/stage0-review.md`，`/project/DECISIONS.md`「最终冻结」  
结论只用：通过 / 打回 / 有分歧。本文件只列问题，不替作者改稿。

## 总结论：打回（第 1 轮）

| 交付物 | 结论 |
| --- | --- |
| `/project/design/competitive-research.md` | 通过。抽查的产品事实与来源一致，均附查阅日期。 |
| `/project/curriculum/capability-map.md` | 通过。原先的 R1 已改。 |
| `/project/curriculum/five-chapter-outline.md` | 通过。原先的 R1 已改。 |
| `/project/curriculum/chapter-1-levels.md` | 打回。R2。 |
| `/project/curriculum/04-diagnostic-and-slice-items.md` | 打回。R4 仍有两处。代码参考解和典型错解此前经本机运行核对，结果正确。 |
| `/project/design/game-design.md` | 通过。学习规则写到了，第 1 章 L8、L10–L12 和作品集来源与「最终冻结」一致。 |

## 评审范围与版本

`/project/curriculum/00-README.md` 写明现行课程稿是 `capability-map.md`、`five-chapter-outline.md`、`chapter-1-levels.md`。`04-diagnostic-and-slice-items.md` 仍是题目草稿。`01`、`02`、`03` 是较早草稿，不作为对齐依据。

本次按 2026-12-13 11:13:01 的文件核对（sha256 前 12 位）：

- capability-map.md `84c8a8181ca2`（11:12:35）
- five-chapter-outline.md `1c5b8fc3e07c`（11:12:35）
- chapter-1-levels.md `5100149a0474`（11:12:57）
- 04-diagnostic-and-slice-items.md `855b2510b007`（11:12:35）
- game-design.md `90acc102cc82`（11:12:34）
- competitive-research.md `9a452aca697f`

## 已改掉的问题

- R1：`capability-map.md` 第 6 行、`five-chapter-outline.md` 第 6 行已改为 `/project/design/game-design.md`。大纲第 126 行已改为第 9 节。
- R3：`chapter-1-levels.md` 第 256 行及测验表已补上 1.A.3、1.A.4、1.B.3、1.E.4、1.G.1，三套测验覆盖全部 15 个本章目标。
- R5：同文件第 290 行已写明评分量表是本项目自拟、事先写明、并对学员公开的，不引用外部量表。
- R6：同文件第 183 行的 L8 提示 3 只示范相邻主题里的一个局部，不再给完整样例。

## 仍存在的问题

### R2　关卡表的 L8、L10–L12 和作品集来源与最终冻结不一致

- 文件与位置：`/project/curriculum/chapter-1-levels.md` 第 67–69 行、第 76 行、第 179 行、第 288 行。
- 问题：`/project/DECISIONS.md`「最终冻结」规定：L8 写 3 条评测样例；L10 为情境决策 1.A.4、1.B.3；L11 为文档 1.A.3；L12 为情境决策 1.E.4、1.G.1；作品集来源为 L5 的需求、L8 的评测样例、L11 的质量验收。并写明「再次冻结」作废。
- 当前关卡表写成：L8 写 5 条；L10 为情境决策 1.A.3、1.G.1；L11 为情境决策 1.A.4、1.B.3；L12 为文档 1.E.4。第 76 行仍引用已作废的「再次冻结」。第 288 行的作品集来源是 L5 和 L8，L10 的质量验收只写“可以补进”。
- `/project/design/game-design.md` 第 110–114 行、第 90 行、第 264 行与「最终冻结」一致。两份现行文件因此对不上。
- 依据：`/project/DECISIONS.md`「最终冻结」和随后的「维持最终冻结」（11:13:05）。后者写明 11:12:47 的关卡表改动不改变裁定，课程设计师只把编号、类型、目标、条数和作品集来源改回最终冻结这一套。
- 建议负责人：课程设计师。按「最终冻结」改回关卡表。游戏设计师这份已经一致，不要改编号。

### R4　切片题目草稿仍有两处第 3 级提示不符合现行规则

- 文件与位置：`/project/curriculum/04-diagnostic-and-slice-items.md` 第 198 行、第 259 行；说明在第 9–12 行。
- 已改：L1 第 145 行、L5 第 278 行的提示 3 已改成相邻情境的局部示范。产品名是「澄湾助手」。
- 仍在：第 198 行 L2 的提示 3 仍写“`WHERE` 里会有标签条件，以及日期的上下界”。第 259 行 L4 的提示 3 仍写“可以用一个字典累计”。这两处仍是本题的结构或做法，不是相邻情境的局部示范。第 9–11 行只标明 L1、L5 的旧提示已被取代，没有标明 L2、L4。
- 依据：`chapter-1-levels.md` 第 18 行：提示 3 是相邻小例子，只示范其中一小部分，不给可换词照抄的完整样例。BRIEF 第 5 节“提示分三级逐级解锁，不直接给答案”。
- 建议负责人：课程设计师。

## 核对通过的部分

### 能力地图 `/project/curriculum/capability-map.md`

- A–G 及 BRIEF 第 4 节的全部子能力都有，并写成可观察行为。
- 权重合计每章 100。第 1 章 A+B+E+F = 82，第 2 章 74；第 3 章 C+D+G = 58，第 4 章 62，第 5 章 70。符合“第 1–2 章以 A、B、E、F 为主；第 3–5 章以 C、D、G 为主”。
- Python、SQL 不预设，由诊断判定，诊断不跳章。

### 5 章大纲 `/project/curriculum/five-chapter-outline.md`

- 职级顺序正确。每章有剧情阶段、主练能力、四类关卡、Boss、现实任务、作品集。
- 5 个现实任务都写明不提交公司名、客户名、内部材料或数据。

### 代码题 `/project/curriculum/04-diagnostic-and-slice-items.md`

在本机用 Python 3.13.5 自带的 SQLite 3.46.1 和 Python 运行。没有在 sql.js 或 Pyodide 中运行。这些是基础语句，下面的结论不受方言影响。

| 题 | 参考解 | 典型错解 1 | 典型错解 2 |
| --- | --- | --- | --- |
| D0-S1 | `u1`、`u3` | 返回全部 4 行，可区分 | 报错 `no such column: ask`，可区分 |
| D0-S2 可见数据 | 2 | 2，区分不出 | 3，可区分 |
| D0-S2 加入隐藏行 `(5, u1, ask, 2026-03-03)` | 2 | 3，可区分 | 3，可区分 |
| D0-P2 | 2 | 3，可区分 | 4，可区分 |
| L2 | `s2/u2`、`s3/u2` | 多出 `s5/u4`，可区分 | 返回 v1 的 4 行，可区分 |
| L4 | retrieval 2、missing 1、generation 1 | 把成功算入，可区分 | 丢掉 missing，可区分 |

D0-P1 的输出是 1，与参考答案一致。D0-S2 必须使用含重复用户的隐藏数据，草稿已写明。判题器尚未实现，验收线 C3 仍不能标通过。

### 同类产品调研 `/project/design/competitive-research.md`

2026-12-13 重新打开来源，以下说法与来源一致：

- PM Trainer 官网描述为 “AI-powered PM training with simulated team feedback”。WebCatalog 写明练习 personas、PRDs、user stories、roadmaps，面向 career switchers, junior PMs, and founders。来源：https://pm-trainer.com ，https://webcatalog.io/en/apps/pm-trainer
- yatinbhalla/PM-trainer：每日生成情境；反馈含 strengths、improvements 和分数；漏练一天连续天数重置；段位按总 XP 从 Novice PM 到 Senior PM。来源：https://github.com/yatinbhalla/PM-trainer
- GoPractice 产品管理模拟器：“go from analyst to product director”；“First practice, then theory”；分析在 Amplitude 等系统中；部分分析可用 AI agents；平均约两个月；价格 $1190。来源：https://gopractice.io/course/pm/
- GoPractice SQL：marketplace 数据库；DAU/WAU/MAU、retention、LTV、unit economics、ROI；调查异常。来源：https://gopractice.io/course/sql/
- SQL Murder Mystery：自学 SQL 的练习兼解谜；SQLite；新手可看 walkthrough；网页 SQL 由 SQL.js 运行；把名字写入 solution 表核对。来源：https://mystery.knightlab.com/ ，https://mystery.knightlab.com/walkthrough.html
- Praxis：Foundations 到 VP 的分级技能图；掌握分而非尝试次数；Leitner 判断卡；干系人角色扮演；决策模拟；可选行业；无 key 时 AI 功能显示不可用并存为草稿。来源：https://github.com/mhamata/product-owner-game
- The 12-Week Accelerator：$500k、十二周、AI 创业公司；三个选项；约 25 分钟；每周排行榜；每次流程不同。来源：https://play.theleancpto.com/
- PM Practice：六项能力，单个情境 2–3 分钟，雷达图，腰带段位解锁参考卡片。来源：https://labs.centercode.com/pm-practice/app

调研覆盖了 PM 练习类产品和 SQL Murder Mystery，并写明优势仍是设计目标、未经试玩验证。未发现编造。

### 游戏设计文档中符合学习规则的部分

- 先尝试再反馈；三级提示不直接给答案；反馈写错在哪、为什么、下次怎么做。
- Boss 无提示、无 AI 帮助。
- 积分和段位只反映能力；不做抽奖、限时焦虑、断签惩罚；漏复习不扣分。
- 六项指标有开局值和变化规则，并标明是设计提案。
- 打开后先出现 L1 的调查决定，诊断在其后。
- L1、L6 的不同选择写了不同的人物反应和指标变化。

## 已由制作人裁定、评审不再列为问题

- 延迟测不作为解锁条件。
- 用了第 3 级提示才完成的这一次不算掌握。
- 第一个有意义的决定是 L1 的调查选择，诊断在其后。
- Boss 超过 20 分钟可以保存后继续，仍无提示。
- “公开量表”指本项目自拟、对学员公开的评分量表，不要求引用外部量表。

Boss 覆盖 4 个目标，超过“每关 1–2 个目标”。关卡表已提出可拆成连续段落、每段 1–2 个目标。评审接受这个处理，前提是拆段后仍不给提示。

## 下一轮

- 课程设计师：R2、R4。
- 游戏设计师：不要改 L8、L10–L12 的编号、类型、目标、条数和作品集来源。

这是第 1 轮打回。同一问题最多打回 2 轮。
