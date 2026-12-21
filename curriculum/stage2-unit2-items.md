# 阶段 2 单元 2 题库草稿：1-07 至 1-12 与单元 2 跳级测验（U2-SKIP / U2-SKIP-B）

负责人：课程设计师  
状态：**待专家评审**（草稿，尚未经评审，不得称为完成，不写代码，不部署公网）。  
依据：`/workspace/project/handoffs/stage2-unit2-curriculum.md`、`/workspace/project/BRIEF.md`、`/workspace/project/DECISIONS.md`、`/workspace/project/curriculum/LEVELS.md`、`/workspace/project/curriculum/chapter-1-levels.md`、`/workspace/project/curriculum/04-diagnostic-and-slice-items.md`、`/workspace/project/curriculum/stage1-retry-variants.md`。  
公司：清澜科技（8 人）。产品：清澜助手（面向律所的互联网 AI 法律助手，律所用它回答当事人的法律咨询）。  
人物（与游戏设计对齐）：林澄（创始人）、韩舟（工程师）、苏棠（算法工程师）、乔麦（律所支持主管）。  
数据全部是虚构样例，不含真实公司、律所、当事人或案件数据。

不改 `/workspace/project/curriculum/LEVELS.md`，不改关卡数量（5 章 25 单元 150 关 + 5 场 Boss，第 1 章 36 关）和题型配比（第 1 章决策 12、SQL 12、Python 8、写作 4）。本文件包含单元 2（用数据说话）全部 6 关（1-07 至 1-12，每关 1 道正题 + 2 道同目标变体，其中 1-12 与阶段 1 切片及变体保持一致并补齐隐含边界用例与三段反馈）以及单元 2 跳级测验首套 `U2-SKIP` 与完整重考套 `U2-SKIP-B`（共 24 道独立题目）。

## 通用规则与口径对齐

- 第一次进入常规关做正题；未掌握或用了提示 3 才完成时，从本关 2 道同目标变体题里抽题重试（优先抽未用过的；两道都用过时抽离上次更久的那一道）。
- 先尝试，再反馈。常规关提示分三级逐级解锁：提示 1 给方向，提示 2 给结构，提示 3 给换情境局部示范、不给本关可照抄答案。用了提示 3 才完成的这一次不算掌握；变体尝试的提示从头开始。
- 反馈均含三段：错在哪、为什么、下次怎么做（做对也说明对在哪个目标上、为什么有效、下次怎样复用）。
- **指标与结算口径**：采用**按关结算**（每关只保留一笔本关结算），决策关每步的「随后看到」「人物反应」「三段反馈」只作当步过程反馈，不累加计入公司指标，不写逐题扣现金条目，与单元 2 游戏流程设计保持一致。
- **跳级测验规则**：无提示、无 AI 帮助，必须同时包含 SQL、情境决策、Python 三种题型，不可用“或”省略。单次坐下来上限 20 分钟，未做完可保存续做，部分作答不记为完成。同一轮重考**保留已达标题型**，但**未达标题型重考必须换同目标新题**（从重考套 `U2-SKIP-B` 抽取），三种题型全部达标才记为单元 2 完成；通过后单元 2 内容仍进入 1、3、7、21 天复习，不跳过 Boss 1、后测（Boss 1 ≥80% 后开放）或作品集。

---

# 一、1-07　SQL　每天多少对话

- 编号与题型：`1-07`，SQL（单元 2 第 1 关）。
- 目标：`1.F.2`（用 `COUNT`、`GROUP BY`、`ORDER BY` 按日/按时段统计对话次数）、`1.B.2`（用数据回答产品问题，并说明这个数字不能证明什么）。
- 掌握线：测试用例全过（样例数据与样例 + 隐含判题行合集均严格匹配，**行顺序敏感**，参考解通过、典型错解含不写 `ORDER BY` 全部被拒绝）**并且**数字局限说明合格；使用提示 3 完成不算掌握。
- 变体方向（按 `chapter-1-levels.md`）：正题按日统计近两周对话次数；变体 A 按小时统计单日对话次数；变体 B 只计人工转接前的每日对话次数。

### 通用表结构（虚构）

表 `daily_conversations`（清澜助手每日咨询对话表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `conv_id` | INTEGER | 这一条对话的编号 |
| `firm_id` | TEXT | 哪一家律所 |
| `lawyer_id` | TEXT | 参与对话的律师编号 |
| `day` | TEXT | 对话日期（格式 `YYYY-MM-DD`） |
| `hour` | INTEGER | 发生小时（`0` 到 `23`） |
| `handed_to_human` | INTEGER | 是否转给人工律师接管（`0` 未转人工，`1` 已转人工） |

---

## 1-07 正题：近两周每天多少对话

### 题面
近两周是 `2026-03-01` 至 `2026-03-14`（含起止两天）。
1. 写一条 SQL：从表 `daily_conversations` 中，取出这 14 天内的记录，按 `day` 分组，统计每天的对话次数 `conv_count`。返回 `day`、`conv_count` 两列，按 `day` 从新到旧（降序）排序。
2. 用一句话说明：如果最近三天每天对话次数都比前一周高，能不能直接说明“使用清澜助手的新律所变多了”？为什么？

### 样例数据（学员可见）

| conv_id | firm_id | lawyer_id | day | hour | handed_to_human |
| --- | --- | --- | --- | --- | --- |
| 1 | f1 | l1 | 2026-03-01 | 10 | 0 |
| 2 | f1 | l1 | 2026-03-05 | 14 | 0 |
| 3 | f2 | l2 | 2026-03-05 | 16 | 1 |
| 4 | f2 | l3 | 2026-03-10 | 9 | 0 |
| 5 | f3 | l4 | 2026-02-28 | 11 | 0 |

### 隐含判题行（判题器与样例合并运行）

| conv_id | firm_id | lawyer_id | day | hour | handed_to_human |
| --- | --- | --- | --- | --- | --- |
| 6 | f1 | l1 | 2026-03-14 | 15 | 0 |
| 7 | f3 | l5 | 2026-03-14 | 17 | 1 |
| 8 | f4 | l6 | 2026-03-15 | 10 | 0 |

### 参考解

```sql
SELECT
  day,
  COUNT(*) AS conv_count
FROM daily_conversations
WHERE day >= '2026-03-01'
  AND day <= '2026-03-14'
GROUP BY day
ORDER BY day DESC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('2026-03-10', 1)`、`('2026-03-05', 2)`、`('2026-03-01', 1)`。
- 样例 + 隐含判题行：`('2026-03-14', 2)`、`('2026-03-10', 1)`、`('2026-03-05', 2)`、`('2026-03-01', 1)`。

### 数字局限说明参考（目标 `1.B.2`，不是唯一措辞）
不能。每天对话次数上升只说明总对话条数变多，不能直接等于新律所或活跃律所变多，也可能是少数老律所重复提问或因答错反复重问。

### 典型错解与三段反馈

**典型错解 1：漏掉 14 天日期范围过滤**
```sql
SELECT
  day,
  COUNT(*) AS conv_count
FROM daily_conversations
GROUP BY day
ORDER BY day DESC;
```
- 错在哪：把范围之外的 `2026-02-28` 和 `2026-03-15` 也算进来了。
- 为什么：没有在 `WHERE` 里限制 `day` 在 `2026-03-01` 至 `2026-03-14` 内。
- 下次怎么做：看到“近两周”这类时间口径，先在 `WHERE` 里写齐起止日期再分组。

**典型错解 2：漏写 `GROUP BY day`**
```sql
SELECT
  day,
  COUNT(*) AS conv_count
FROM daily_conversations
WHERE day >= '2026-03-01'
  AND day <= '2026-03-14';
```
- 错在哪：结果只输出了 1 行，把整两周所有对话合并成了一个总数。
- 为什么：没有 `GROUP BY day`，`COUNT(*)` 会汇总全部符合条件的行。
- 下次怎么做：要求“每天一行”时，必须配合 `GROUP BY day`。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  day,
  COUNT(*) AS conv_count
FROM daily_conversations
WHERE day >= '2026-03-01'
  AND day <= '2026-03-14'
GROUP BY day;
```
- 错在哪：日期按从旧到新排，最新的一天没有排在最前面。
- 为什么：不写 `ORDER BY` 时不会按日期降序返回。
- 下次怎么做：题目要求按日期从新到旧排序时，显式写 `ORDER BY day DESC`。

### 提示（三级逐级解锁）
- 提示 1：先筛出这 14 天，再按日期分组数行数，最后把最新日期排到最前。
- 提示 2：子句顺序是 `SELECT day, COUNT(*) ... FROM ... WHERE ... GROUP BY day ORDER BY day DESC`。
- 提示 3：相邻情境局部示范（不涉本关）：统计某图书室 4 月份每天的借阅记录数并让最近一天排最前，结构是先用 `WHERE` 卡 4 月起止日期，再 `GROUP BY borrow_date` 和 `ORDER BY borrow_date DESC`。这里换了表名与列名，不给出本题 SQL。

### 通过判定规则
- SQL 结果在样例和样例 + 隐含判题行上均严格匹配期望结果（行序敏感），参考解通过、上述 3 个典型错解全部被拒绝；
- 且数字局限说明已提交并明确答出“不能”及原因（若走自评检查须引用整段原文并标明「这是自评，尚未独立核对」）。

---

## 1-07 变体 A：按小时统计某天各时段对话次数

### 题面
只看 `2026-03-10` 这一天。
1. 写一条 SQL：从表 `daily_conversations` 中，取出 `day = '2026-03-10'` 的记录，按 `hour` 分组，统计每个小时的对话次数 `conv_count`。返回 `hour`、`conv_count` 两列，按 `conv_count` 从高到低排序；次数相同时按 `hour` 从小到大排序。
2. 用一句话说明：某一个小时的对话次数最多，能不能直接说明“这个时段新签约的律所最多”？为什么？

### 样例数据（学员可见）

| conv_id | firm_id | lawyer_id | day | hour | handed_to_human |
| --- | --- | --- | --- | --- | --- |
| 101 | f1 | l1 | 2026-03-10 | 9 | 0 |
| 102 | f2 | l2 | 2026-03-10 | 14 | 0 |
| 103 | f2 | l3 | 2026-03-10 | 14 | 1 |
| 104 | f3 | l4 | 2026-03-10 | 14 | 0 |
| 105 | f1 | l1 | 2026-03-10 | 16 | 0 |
| 106 | f4 | l5 | 2026-03-09 | 14 | 0 |

### 隐含判题行（判题器与样例合并运行）

| conv_id | firm_id | lawyer_id | day | hour | handed_to_human |
| --- | --- | --- | --- | --- | --- |
| 107 | f3 | l4 | 2026-03-10 | 16 | 1 |
| 108 | f2 | l2 | 2026-03-11 | 9 | 0 |

### 参考解

```sql
SELECT
  hour,
  COUNT(*) AS conv_count
FROM daily_conversations
WHERE day = '2026-03-10'
GROUP BY hour
ORDER BY conv_count DESC, hour ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`(14, 3)`、`(9, 1)`、`(16, 1)`。
- 样例 + 隐含判题行：`(14, 3)`、`(16, 2)`、`(9, 1)`。

### 数字局限说明参考（目标 `1.B.2`）
不能。某小时对话次数高只反映该时段提问集中，不能说明新签约律所多，也可能是老律所集中接待或同批律师连续重试。

### 典型错解与三段反馈

**典型错解 1：漏写 `WHERE day = '2026-03-10'`**
```sql
SELECT
  hour,
  COUNT(*) AS conv_count
FROM daily_conversations
GROUP BY hour
ORDER BY conv_count DESC, hour ASC;
```
- 错在哪：把 `2026-03-09` 和 `2026-03-11` 的记录也混进来了。
- 为什么：没有先筛选目标日期。
- 下次怎么做：题目限定某一天时，务必在 `WHERE` 里写明 `day = '2026-03-10'`。

**典型错解 2：漏写 `DESC`，按次数从低到高排**
```sql
SELECT
  hour,
  COUNT(*) AS conv_count
FROM daily_conversations
WHERE day = '2026-03-10'
GROUP BY hour
ORDER BY conv_count ASC, hour ASC;
```
- 错在哪：最冷清的小时排在了最前面。
- 为什么：没有写 `DESC` 降序。
- 下次怎么做：找高峰时段时，按计数列写 `DESC`。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  hour,
  COUNT(*) AS conv_count
FROM daily_conversations
WHERE day = '2026-03-10'
GROUP BY hour;
```
- 错在哪：`9` 点排在了对话最多的 `14` 点前面。
- 为什么：不写 `ORDER BY` 时不会按对话次数降序输出。
- 下次怎么做：补上 `ORDER BY conv_count DESC, hour ASC`。

### 提示（三级逐级解锁）
- 提示 1：先锁定 `2026-03-10` 这一天，再按 `hour` 分组计数并按次数降序排列。
- 提示 2：结构是 `WHERE day = '2026-03-10' GROUP BY hour ORDER BY conv_count DESC, hour ASC`。
- 提示 3：相邻情境局部示范（不涉本关）：查诊所某一天挂号量最高的小时，先按就诊日期过滤，再 `GROUP BY visit_hour` 并按次数降序。这里不给出本题 SQL。

### 通过判定规则
- SQL 在样例和完整判题行上均严格匹配期望结果（行序敏感），参考解通过、上述 3 个错解全部被拒绝；且数字局限说明合格。

---

## 1-07 变体 B：只计人工转接前的每日对话次数

### 题面
近两周是 `2026-03-01` 至 `2026-03-14`（含起止两天）。
1. 写一条 SQL：从表 `daily_conversations` 中，只看这 14 天内**未转人工**（`handed_to_human = 0`）的对话，按 `day` 分组，统计每天的未转人工对话次数 `ai_only_count`。返回 `day`、`ai_only_count` 两列，按 `day` 从新到旧（降序）排序。
2. 用一句话说明：未转人工的每日对话次数变高，能不能直接说明“助手把这些问题都答对了”？为什么？

### 样例数据（学员可见）

| conv_id | firm_id | lawyer_id | day | hour | handed_to_human |
| --- | --- | --- | --- | --- | --- |
| 201 | f1 | l1 | 2026-03-02 | 10 | 0 |
| 202 | f1 | l1 | 2026-03-02 | 11 | 1 |
| 203 | f2 | l2 | 2026-03-06 | 15 | 0 |
| 204 | f2 | l3 | 2026-03-06 | 16 | 0 |
| 205 | f3 | l4 | 2026-03-11 | 9 | 1 |
| 206 | f4 | l5 | 2026-02-27 | 14 | 0 |

### 隐含判题行（判题器与样例合并运行）

| conv_id | firm_id | lawyer_id | day | hour | handed_to_human |
| --- | --- | --- | --- | --- | --- |
| 207 | f1 | l2 | 2026-03-14 | 13 | 0 |
| 208 | f3 | l4 | 2026-03-15 | 10 | 0 |

### 参考解

```sql
SELECT
  day,
  COUNT(*) AS ai_only_count
FROM daily_conversations
WHERE handed_to_human = 0
  AND day >= '2026-03-01'
  AND day <= '2026-03-14'
GROUP BY day
ORDER BY day DESC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('2026-03-06', 2)`、`('2026-03-02', 1)`。
- 样例 + 隐含判题行：`('2026-03-14', 1)`、`('2026-03-06', 2)`、`('2026-03-02', 1)`。

### 数字局限说明参考（目标 `1.B.2`）
不能。没有转人工只说明没触发人工接管，不能证明助手答对了，也可能是律师或当事人不满意直接关闭页面，或压根没找到转人工入口。

### 典型错解与三段反馈

**典型错解 1：漏掉 `handed_to_human = 0` 条件**
```sql
SELECT
  day,
  COUNT(*) AS ai_only_count
FROM daily_conversations
WHERE day >= '2026-03-01'
  AND day <= '2026-03-14'
GROUP BY day
ORDER BY day DESC;
```
- 错在哪：把已转人工的记录也算了进来，多出了 `2026-03-11`，且 `2026-03-02` 偏高。
- 为什么：没有按 `handed_to_human = 0` 过滤。
- 下次怎么做：先圈出题目里的状态限定词（如“未转人工”），写进 `WHERE`。

**典型错解 2：漏掉日期范围过滤**
```sql
SELECT
  day,
  COUNT(*) AS ai_only_count
FROM daily_conversations
WHERE handed_to_human = 0
GROUP BY day
ORDER BY day DESC;
```
- 错在哪：把 14 天外的 `2026-02-27` 和 `2026-03-15` 也算了进来。
- 为什么：只过滤了状态，漏了日期窗口。
- 下次怎么做：多个筛选条件用 `AND` 连在一起。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  day,
  COUNT(*) AS ai_only_count
FROM daily_conversations
WHERE handed_to_human = 0
  AND day >= '2026-03-01'
  AND day <= '2026-03-14'
GROUP BY day;
```
- 错在哪：日期按从旧到新排，不符合从新到旧的要求。
- 为什么：缺少 `ORDER BY day DESC`。
- 下次怎么做：分组后按题目要求补齐 `ORDER BY day DESC`。

### 提示（三级逐级解锁）
- 提示 1：同时满足“未转人工”和“近 14 天”两个条件，再按天计数并把最新日期排最前。
- 提示 2：`WHERE handed_to_human = 0 AND day >= ... AND day <= ... GROUP BY day ORDER BY day DESC`。
- 提示 3：相邻情境局部示范（不涉本关）：统计维修站两周内每天“未返修（`reworked = 0`）”的工单数，写法是用 `AND` 连接状态和日期范围，再按日期分组并降序。这里不给出本题 SQL。

### 通过判定规则
- SQL 在样例和完整判题行上均严格匹配期望结果（行序敏感），参考解通过、上述 3 个错解全部被拒绝；且数字局限说明合格。

---

# 二、1-08　SQL　按律所分组

- 编号与题型：`1-08`，SQL（单元 2 第 2 关）。
- 目标：`1.F.2`（用 `GROUP BY` 看对话量分布，判断是否少数律所贡献大半量，并区分行数与去重人数/天数）。
- 掌握线：测试用例全过（样例数据与样例 + 隐含判题行合集均严格匹配，**行顺序敏感**，参考解通过、典型错解含不写 `ORDER BY` 全部被拒绝）；使用提示 3 完成不算掌握。
- 变体方向（按 `chapter-1-levels.md`）：正题按律所分组；变体 A 按问题类型分组；变体 B 按接待律师分组。

### 通用表结构（虚构）

表 `firm_conversations`（清澜助手对话分布表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `conv_id` | INTEGER | 这一条对话的编号 |
| `firm_id` | TEXT | 哪一家律所 |
| `lawyer_id` | TEXT | 接待或发起这场对话的律师编号 |
| `topic` | TEXT | 咨询主题（`matter_status` 委托进度、`case_material` 案件材料、`fee_info` 收费说明、`export_consult` 导出咨询记录） |
| `day` | TEXT | 发生日期（格式 `YYYY-MM-DD`） |

---

## 1-08 正题：按律所分组看对话量分布

### 题面
从表 `firm_conversations` 中，按 `firm_id` 分组，统计每家律所的：
1. 对话次数 `conv_count`；
2. 参与对话的**不同律师数** `lawyer_count`。

返回 `firm_id`、`conv_count`、`lawyer_count` 三列，按 `conv_count` 从高到低排序；次数相同时按 `firm_id` 升序排序。

### 样例数据（学员可见）

| conv_id | firm_id | lawyer_id | topic | day |
| --- | --- | --- | --- | --- |
| 1 | f1 | l1 | fee_info | 2026-03-03 |
| 2 | f2 | l2 | matter_status | 2026-03-03 |
| 3 | f2 | l2 | matter_status | 2026-03-04 |
| 4 | f2 | l3 | case_material | 2026-03-05 |
| 5 | f2 | l2 | export_consult | 2026-03-06 |
| 6 | f3 | l4 | fee_info | 2026-03-06 |

### 隐含判题行（判题器与样例合并运行）

| conv_id | firm_id | lawyer_id | topic | day |
| --- | --- | --- | --- | --- |
| 7 | f3 | l5 | matter_status | 2026-03-07 |
| 8 | f1 | l6 | case_material | 2026-03-07 |
| 9 | f4 | l7 | fee_info | 2026-03-08 |

### 参考解

```sql
SELECT
  firm_id,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM firm_conversations
GROUP BY firm_id
ORDER BY conv_count DESC, firm_id ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('f2', 4, 2)`、`('f1', 1, 1)`、`('f3', 1, 1)`。
- 样例 + 隐含判题行：`('f2', 4, 2)`、`('f1', 2, 2)`、`('f3', 2, 2)`、`('f4', 1, 1)`。

### 典型错解与三段反馈

**典型错解 1：没写 `DISTINCT`，把对话次数当成不同律师数**
```sql
SELECT
  firm_id,
  COUNT(*) AS conv_count,
  COUNT(lawyer_id) AS lawyer_count
FROM firm_conversations
GROUP BY firm_id
ORDER BY conv_count DESC, firm_id ASC;
```
- 错在哪：`f2` 的 `lawyer_count` 算成了 4，实际只有 `l2`、`l3` 共 2 位律师。
- 为什么：`COUNT(lawyer_id)` 按行计数，不去重。
- 下次怎么做：统计不同人数时务必写 `COUNT(DISTINCT lawyer_id)`。

**典型错解 2：漏写 `DESC`，按从少到多排序**
```sql
SELECT
  firm_id,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM firm_conversations
GROUP BY firm_id
ORDER BY conv_count ASC, firm_id ASC;
```
- 错在哪：对话最少的律所排在了最上面，看不出谁贡献了大半对话量。
- 为什么：默认升序会把最小数字放前面。
- 下次怎么做：按贡献从高到低排，写 `ORDER BY conv_count DESC, firm_id ASC`。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  firm_id,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM firm_conversations
GROUP BY firm_id;
```
- 错在哪：`f1` 排在了贡献大半对话量的 `f2` 前面。
- 为什么：没有写 `ORDER BY`，结果按分组键顺序返回。
- 下次怎么做：在 `GROUP BY` 后补齐 `ORDER BY conv_count DESC, firm_id ASC`。

### 提示（三级逐级解锁）
- 提示 1：按 `firm_id` 分组，同时算总行数和不同律师数，并把对话最多的律所排最前。
- 提示 2：`SELECT firm_id, COUNT(*), COUNT(DISTINCT lawyer_id) FROM firm_conversations GROUP BY firm_id ORDER BY conv_count DESC, firm_id ASC`。
- 提示 3：相邻情境局部示范（不涉本关）：看哪家门店贡献了最多维修单以及有多少位不同技师参与，写法是按门店分组、用 `COUNT(*)` 算单数、用 `COUNT(DISTINCT tech_id)` 算技师数再降序。这里不给出本题 SQL。

### 通过判定规则
- 样例与完整判题行结果均严格匹配期望结果（行序敏感），参考解通过、上述 3 个典型错解全部被拒绝。

---

## 1-08 变体 A：按问题类型（`topic`）分组

### 题面
从表 `firm_conversations` 中，按 `topic` 分组，统计每类问题的：
1. 对话次数 `conv_count`；
2. 问过这类问题的**不同律所数** `firm_count`。

返回 `topic`、`conv_count`、`firm_count` 三列，按 `conv_count` 从高到低排序；次数相同时按 `topic` 升序排序。

### 样例数据（学员可见）

| conv_id | firm_id | lawyer_id | topic | day |
| --- | --- | --- | --- | --- |
| 11 | f1 | l1 | case_material | 2026-03-03 |
| 12 | f2 | l2 | matter_status | 2026-03-03 |
| 13 | f2 | l3 | matter_status | 2026-03-04 |
| 14 | f3 | l4 | matter_status | 2026-03-05 |
| 15 | f1 | l1 | fee_info | 2026-03-05 |
| 16 | f3 | l4 | fee_info | 2026-03-06 |

### 隐含判题行（判题器与样例合并运行）

| conv_id | firm_id | lawyer_id | topic | day |
| --- | --- | --- | --- | --- |
| 17 | f2 | l2 | matter_status | 2026-03-07 |
| 18 | f4 | l5 | export_consult | 2026-03-07 |

### 参考解

```sql
SELECT
  topic,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT firm_id) AS firm_count
FROM firm_conversations
GROUP BY topic
ORDER BY conv_count DESC, topic ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('matter_status', 3, 2)`、`('fee_info', 2, 2)`、`('case_material', 1, 1)`。
- 样例 + 隐含判题行：`('matter_status', 4, 2)`、`('fee_info', 2, 2)`、`('case_material', 1, 1)`、`('export_consult', 1, 1)`。

### 典型错解与三段反馈

**典型错解 1：没写 `DISTINCT`，把对话次数当成不同律所数**
```sql
SELECT
  topic,
  COUNT(*) AS conv_count,
  COUNT(firm_id) AS firm_count
FROM firm_conversations
GROUP BY topic
ORDER BY conv_count DESC, topic ASC;
```
- 错在哪：`matter_status` 的 `firm_count` 被高估成了 3（完整判题为 4），实际只有 `f2`、`f3` 两家律所。
- 为什么：`COUNT(firm_id)` 不去重。
- 下次怎么做：统计不同律所数时用 `COUNT(DISTINCT firm_id)`。

**典型错解 2：仍按 `firm_id` 分组而非 `topic`**
```sql
SELECT
  firm_id,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT firm_id) AS firm_count
FROM firm_conversations
GROUP BY firm_id
ORDER BY conv_count DESC, firm_id ASC;
```
- 错在哪：返回的是律所分布而不是问题类型分布。
- 为什么：照搬了正题的分组列 `firm_id`。
- 下次怎么做：先确认题目要求“按什么分组”，把对应的列放到 `SELECT` 和 `GROUP BY` 里。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  topic,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT firm_id) AS firm_count
FROM firm_conversations
GROUP BY topic;
```
- 错在哪：`case_material` 排在了对话最多的 `matter_status` 前面。
- 为什么：不写 `ORDER BY` 时按字母序返回。
- 下次怎么做：补上 `ORDER BY conv_count DESC, topic ASC`。

### 提示（三级逐级解锁）
- 提示 1：分组列换成了 `topic`，同时数对话行数和不同律所数。
- 提示 2：`GROUP BY topic` 配合 `COUNT(DISTINCT firm_id)` 和 `ORDER BY conv_count DESC, topic ASC`。
- 提示 3：相邻情境局部示范（不涉本关）：按图书分类统计借阅次数和不同借阅人数，写法是 `GROUP BY category` 与 `COUNT(DISTINCT reader_id)` 再按次数降序。这里不给出本题 SQL。

### 通过判定规则
- 样例与完整判题行结果均严格匹配期望结果（行序敏感），参考解通过、上述 3 个典型错解全部被拒绝。

---

## 1-08 变体 B：按接待律师（`lawyer_id`）分组

### 题面
从表 `firm_conversations` 中，按 `lawyer_id` 分组，统计每位接待律师的：
1. 对话次数 `conv_count`；
2. 活跃的**不同天数** `active_days`。

返回 `lawyer_id`、`conv_count`、`active_days` 三列，按 `conv_count` 从高到低排序；次数相同时按 `lawyer_id` 升序排序。

### 样例数据（学员可见）

| conv_id | firm_id | lawyer_id | topic | day |
| --- | --- | --- | --- | --- |
| 21 | f1 | l1 | fee_info | 2026-03-03 |
| 22 | f2 | l2 | matter_status | 2026-03-03 |
| 23 | f2 | l2 | case_material | 2026-03-03 |
| 24 | f2 | l2 | export_consult | 2026-03-04 |
| 25 | f3 | l3 | fee_info | 2026-03-05 |
| 26 | f3 | l3 | matter_status | 2026-03-06 |

### 隐含判题行（判题器与样例合并运行）

| conv_id | firm_id | lawyer_id | topic | day |
| --- | --- | --- | --- | --- |
| 27 | f2 | l2 | fee_info | 2026-03-04 |
| 28 | f4 | l4 | case_material | 2026-03-07 |

### 参考解

```sql
SELECT
  lawyer_id,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT day) AS active_days
FROM firm_conversations
GROUP BY lawyer_id
ORDER BY conv_count DESC, lawyer_id ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('l2', 3, 2)`、`('l3', 2, 2)`、`('l1', 1, 1)`。
- 样例 + 隐含判题行：`('l2', 4, 2)`、`('l3', 2, 2)`、`('l1', 1, 1)`、`('l4', 1, 1)`。

### 典型错解与三段反馈

**典型错解 1：没写 `DISTINCT`，把对话次数当成活跃天数**
```sql
SELECT
  lawyer_id,
  COUNT(*) AS conv_count,
  COUNT(day) AS active_days
FROM firm_conversations
GROUP BY lawyer_id
ORDER BY conv_count DESC, lawyer_id ASC;
```
- 错在哪：`l2` 同一天有多条对话，活跃天数被高估成了 3（完整判题为 4），实际只有 2 天。
- 为什么：`COUNT(day)` 不对日期去重。
- 下次怎么做：算“不同天数”时写 `COUNT(DISTINCT day)`。

**典型错解 2：漏写 `DESC`，按从少到多排序**
```sql
SELECT
  lawyer_id,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT day) AS active_days
FROM firm_conversations
GROUP BY lawyer_id
ORDER BY conv_count ASC, lawyer_id ASC;
```
- 错在哪：最不活跃的律师排在了最前面。
- 为什么：排序写成了升序。
- 下次怎么做：按使用次数从高到低排，写 `DESC`。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  lawyer_id,
  COUNT(*) AS conv_count,
  COUNT(DISTINCT day) AS active_days
FROM firm_conversations
GROUP BY lawyer_id;
```
- 错在哪：`l1` 排在了对话最多的 `l2` 前面。
- 为什么：没写 `ORDER BY` 不会按对话次数降序排列。
- 下次怎么做：补上 `ORDER BY conv_count DESC, lawyer_id ASC`。

### 提示（三级逐级解锁）
- 提示 1：按 `lawyer_id` 分组，同时算总次数和去重后的活跃天数。
- 提示 2：天数去重用 `COUNT(DISTINCT day)`，排序写 `ORDER BY conv_count DESC, lawyer_id ASC`。
- 提示 3：相邻情境局部示范（不涉本关）：统计每位巡检员的打卡次数和不同打卡天数，写法是 `GROUP BY inspector_id` 下分别写 `COUNT(*)` 和 `COUNT(DISTINCT check_day)`。这里不给出本题 SQL。

### 通过判定规则
- 样例与完整判题行结果均严格匹配期望结果（行序敏感），参考解通过、上述 3 个典型错解全部被拒绝。

---

# 三、1-09　SQL　对话连上委托

- 编号与题型：`1-09`，SQL（单元 2 第 3 关）。
- 目标：`1.F.2`（用简单 `JOIN` 关联对话与委托记录，按时间窗统计关联结果）、`1.B.2`（说明关联统计的数字局限）。
- 掌握线：测试用例全过（样例数据与样例 + 隐含判题行合集均严格匹配，**行顺序敏感**，参考解通过、典型错解含不写 `ORDER BY` 全部被拒绝）**并且**数字局限说明合格；使用提示 3 完成不算掌握。
- 变体方向（按 `chapter-1-levels.md`）：正题关联建立委托后 24 小时内的对话；变体 A 关联补充材料请求后 24 小时内的对话；变体 B 关联委托进度更新后 24 小时内的对话。
- 说明：为保证跨引擎时间差计算清晰无时区歧义，时间列均以同一基准起算的小时整数表示（例如 `100` 表示基准后第 100 小时，`124` 表示 24 小时后）。

---

## 1-09 正题：统计建立委托后 24 小时内的对话数

### 表结构（虚构）

表 `matters`（律所委托表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `matter_id` | INTEGER | 委托编号 |
| `firm_id` | TEXT | 哪一家律所 |
| `created_hour` | INTEGER | 委托建立时刻（统一小时计数） |

表 `conversations`（清澜助手咨询对话表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `conv_id` | INTEGER | 对话编号 |
| `firm_id` | TEXT | 哪一家律所 |
| `matter_id` | INTEGER | 对应的委托编号 |
| `conv_hour` | INTEGER | 对话发生时刻（统一小时计数） |
| `topic` | TEXT | 咨询主题 |

### 题面
1. 写一条 SQL：关联表 `conversations` 和表 `matters`（按 `matter_id` 且同属 `firm_id` 关联），筛出发生在**建立委托后 24 小时内**（含 0 小时与 24 小时，即 `conv_hour >= created_hour` 且 `conv_hour <= created_hour + 24`）的对话，按 `firm_id` 分组，统计每家律所符合条件的对话数 `within_24h_count`。返回 `firm_id`、`within_24h_count` 两列，按 `within_24h_count` 从高到低排序；相同时按 `firm_id` 升序排序。
2. 用一句话说明：这个数字能不能直接证明“这些委托是因为清澜助手的回答才签下来的”？为什么？

### 样例数据（学员可见）

表 `matters`：

| matter_id | firm_id | created_hour |
| --- | --- | --- |
| 1 | f1 | 100 |
| 2 | f2 | 200 |
| 3 | f2 | 240 |
| 4 | f3 | 300 |

表 `conversations`：

| conv_id | firm_id | matter_id | conv_hour | topic |
| --- | --- | --- | --- | --- |
| 11 | f1 | 1 | 110 | matter_status |
| 12 | f1 | 1 | 95 | fee_info |
| 13 | f2 | 2 | 205 | case_material |
| 14 | f2 | 2 | 224 | matter_status |
| 15 | f2 | 3 | 250 | matter_status |
| 16 | f2 | 2 | 230 | export_consult |
| 17 | f3 | 4 | 330 | matter_status |

### 隐含判题行（判题器与样例合并运行）

表 `matters` 隐含行：

| matter_id | firm_id | created_hour |
| --- | --- | --- |
| 5 | f1 | 150 |

表 `conversations` 隐含行：

| conv_id | firm_id | matter_id | conv_hour | topic |
| --- | --- | --- | --- | --- |
| 18 | f1 | 5 | 150 | case_material |
| 19 | f2 | 3 | 265 | matter_status |

### 参考解

```sql
SELECT
  m.firm_id,
  COUNT(*) AS within_24h_count
FROM conversations c
JOIN matters m
  ON c.matter_id = m.matter_id
 AND c.firm_id = m.firm_id
WHERE c.conv_hour >= m.created_hour
  AND c.conv_hour <= m.created_hour + 24
GROUP BY m.firm_id
ORDER BY within_24h_count DESC, m.firm_id ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('f2', 3)`、`('f1', 1)`。
- 样例 + 隐含判题行：`('f2', 3)`、`('f1', 2)`。

### 数字局限说明参考（目标 `1.B.2`）
不能。这只统计了建立委托后 24 小时内发生的对话条数，发生在建立之后而不是之前，不能证明是助手促成了委托，也没有区分这些对话是顺利推进还是出错追问。

### 典型错解与三段反馈

**典型错解 1：漏写上限 `<= m.created_hour + 24`**
```sql
SELECT
  m.firm_id,
  COUNT(*) AS within_24h_count
FROM conversations c
JOIN matters m
  ON c.matter_id = m.matter_id
 AND c.firm_id = m.firm_id
WHERE c.conv_hour >= m.created_hour
GROUP BY m.firm_id
ORDER BY within_24h_count DESC, m.firm_id ASC;
```
- 错在哪：把超过 24 小时的对话（如 `conv_id = 16, 17, 19`）也算进了结果。
- 为什么：只限制了在建立委托之后，没有卡 24 小时上限。
- 下次怎么做：时间窗口一定要同时写清下界和上界。

**典型错解 2：漏写下限 `>= m.created_hour`**
```sql
SELECT
  m.firm_id,
  COUNT(*) AS within_24h_count
FROM conversations c
JOIN matters m
  ON c.matter_id = m.matter_id
 AND c.firm_id = m.firm_id
WHERE c.conv_hour <= m.created_hour + 24
GROUP BY m.firm_id
ORDER BY within_24h_count DESC, m.firm_id ASC;
```
- 错在哪：把建立委托之前发生的对话（`conv_id = 12`，`95 < 100`）也算了进来。
- 为什么：缺少下界条件，建委托前的咨询都会满足 `<= created_hour + 24`。
- 下次怎么做：“建立后 24 小时内”必须同时满足 `>= created_hour` 和 `<= created_hour + 24`。

**典型错解 3：只按 `firm_id` 关联，漏写 `matter_id` 关联导致错配重复**
```sql
SELECT
  m.firm_id,
  COUNT(*) AS within_24h_count
FROM conversations c
JOIN matters m
  ON c.firm_id = m.firm_id
WHERE c.conv_hour >= m.created_hour
  AND c.conv_hour <= m.created_hour + 24
GROUP BY m.firm_id
ORDER BY within_24h_count DESC, m.firm_id ASC;
```
- 错在哪：`f2` 下同一家律所有多个委托，只按 `firm_id` 关联会把一条对话配到别的委托上，造成计数错误（`conv_id = 16` 在 `230` 时会被误匹配，或跨委托重复计数）。
- 为什么：没有用主键 `matter_id` 对齐对应委托。
- 下次怎么做：两表关联时先确认唯一对应键（本题是 `matter_id` 和 `firm_id`）。

**典型错解 4：完全不写 `ORDER BY`**
```sql
SELECT
  m.firm_id,
  COUNT(*) AS within_24h_count
FROM conversations c
JOIN matters m
  ON c.matter_id = m.matter_id
 AND c.firm_id = m.firm_id
WHERE c.conv_hour >= m.created_hour
  AND c.conv_hour <= m.created_hour + 24
GROUP BY m.firm_id;
```
- 错在哪：`f1` 排在了对话数更多的 `f2` 前面。
- 为什么：缺少 `ORDER BY` 降序。
- 下次怎么做：补上 `ORDER BY within_24h_count DESC, m.firm_id ASC`。

### 提示（三级逐级解锁）
- 提示 1：把两张表按 `matter_id`（和 `firm_id`）连起来，再卡 `conv_hour` 在 `created_hour` 到 `created_hour + 24` 之间，最后按律所分组降序。
- 提示 2：`FROM conversations c JOIN matters m ON c.matter_id = m.matter_id AND c.firm_id = m.firm_id WHERE ... GROUP BY m.firm_id ORDER BY ...`。
- 提示 3：相邻情境局部示范（不涉本关）：把“报修单表”和“回访记录表”按 `repair_id` 关联，筛选回访时刻在报修后 48 小时内的记录，写法是 `JOIN ... ON a.repair_id = b.repair_id WHERE b.call_hour >= a.open_hour AND b.call_hour <= a.open_hour + 48`。这里不给出本题 SQL。

### 通过判定规则
- SQL 在样例和完整判题行上均严格匹配期望结果（行序敏感），参考解通过、上述 4 个错解全部被拒绝；且数字局限说明合格。

---

## 1-09 变体 A：关联补充材料请求后 24 小时内的对话

### 表结构（虚构）

表 `material_requests`（补充材料请求表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `req_id` | INTEGER | 补充材料请求编号 |
| `firm_id` | TEXT | 哪一家律所 |
| `matter_id` | INTEGER | 对应的委托编号 |
| `req_hour` | INTEGER | 发出补充材料请求的时刻（统一小时计数） |

表 `conversations`（结构同正题：`conv_id`、`firm_id`、`matter_id`、`conv_hour`、`topic`）。

### 题面
1. 写一条 SQL：关联 `conversations` 与 `material_requests`（按 `matter_id` 和 `firm_id` 关联），筛出发生在**发出补充材料请求后 24 小时内**（`conv_hour >= req_hour` 且 `conv_hour <= req_hour + 24`）的对话，按 `firm_id` 分组，统计每家律所的对话数 `follow_count`。返回 `firm_id`、`follow_count`，按 `follow_count` 从高到低排序，相同时按 `firm_id` 升序排序。
2. 用一句话说明：这个数字高，能不能直接说明“补充材料说明写得太难懂”？为什么？

### 样例数据（学员可见）

表 `material_requests`：

| req_id | firm_id | matter_id | req_hour |
| --- | --- | --- | --- |
| 1 | f1 | 10 | 50 |
| 2 | f2 | 20 | 100 |
| 3 | f2 | 21 | 130 |

表 `conversations`：

| conv_id | firm_id | matter_id | conv_hour | topic |
| --- | --- | --- | --- | --- |
| 31 | f1 | 10 | 60 | case_material |
| 32 | f1 | 10 | 45 | fee_info |
| 33 | f2 | 20 | 105 | case_material |
| 34 | f2 | 20 | 124 | case_material |
| 35 | f2 | 21 | 140 | matter_status |
| 36 | f2 | 20 | 145 | case_material |

### 隐含判题行（判题器与样例合并运行）

表 `material_requests` 隐含行：

| req_id | firm_id | matter_id | req_hour |
| --- | --- | --- | --- |
| 4 | f3 | 30 | 200 |

表 `conversations` 隐含行：

| conv_id | firm_id | matter_id | conv_hour | topic |
| --- | --- | --- | --- | --- |
| 37 | f3 | 30 | 210 | case_material |
| 38 | f1 | 10 | 80 | case_material |

### 参考解

```sql
SELECT
  r.firm_id,
  COUNT(*) AS follow_count
FROM conversations c
JOIN material_requests r
  ON c.matter_id = r.matter_id
 AND c.firm_id = r.firm_id
WHERE c.conv_hour >= r.req_hour
  AND c.conv_hour <= r.req_hour + 24
GROUP BY r.firm_id
ORDER BY follow_count DESC, r.firm_id ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('f2', 3)`、`('f1', 1)`。
- 样例 + 隐含判题行：`('f2', 3)`、`('f1', 1)`、`('f3', 1)`。

### 数字局限说明参考（目标 `1.B.2`）
不能。24 小时内对话多只说明发出请求后有跟进对话，可能是当事人正常提交材料确认，也可能是询问其他进度，必须抽看对话内容才能判断是否难懂。

### 典型错解与三段反馈

**典型错解 1：漏写上限 `<= r.req_hour + 24`**
```sql
SELECT
  r.firm_id,
  COUNT(*) AS follow_count
FROM conversations c
JOIN material_requests r
  ON c.matter_id = r.matter_id
 AND c.firm_id = r.firm_id
WHERE c.conv_hour >= r.req_hour
GROUP BY r.firm_id
ORDER BY follow_count DESC, r.firm_id ASC;
```
- 错在哪：把超过 24 小时的 `conv_id = 36, 38` 也算了进来。
- 为什么：没有限制时间窗上限。
- 下次怎么做：同时写 `>= r.req_hour` 和 `<= r.req_hour + 24`。

**典型错解 2：漏写下限 `>= r.req_hour`**
```sql
SELECT
  r.firm_id,
  COUNT(*) AS follow_count
FROM conversations c
JOIN material_requests r
  ON c.matter_id = r.matter_id
 AND c.firm_id = r.firm_id
WHERE c.conv_hour <= r.req_hour + 24
GROUP BY r.firm_id
ORDER BY follow_count DESC, r.firm_id ASC;
```
- 错在哪：把发出请求前的 `conv_id = 32` 也算了进来。
- 为什么：缺少下界导致请求前的对话被误计。
- 下次怎么做：核对时间区间两端是否都已写进 `WHERE`。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  r.firm_id,
  COUNT(*) AS follow_count
FROM conversations c
JOIN material_requests r
  ON c.matter_id = r.matter_id
 AND c.firm_id = r.firm_id
WHERE c.conv_hour >= r.req_hour
  AND c.conv_hour <= r.req_hour + 24
GROUP BY r.firm_id;
```
- 错在哪：`f1` 排在了跟进对话更多的 `f2` 前面。
- 为什么：缺少 `ORDER BY` 降序。
- 下次怎么做：补上 `ORDER BY follow_count DESC, r.firm_id ASC`。

### 提示（三级逐级解锁）
- 提示 1：按 `matter_id` 与 `firm_id` 关联两表，筛选 `req_hour` 到 `req_hour + 24` 之间的对话再按律所统计。
- 提示 2：结构与正题一致，只需替换关联表为 `material_requests`、时间列为 `req_hour`。
- 提示 3：相邻情境局部示范（不涉本关）：把“通知发送表”和“签到表”按 `event_id` 关联，数发出通知后 12 小时内的签到条数，先写 `JOIN ... ON`，再写上下界时间条件。这里不给出本题 SQL。

### 通过判定规则
- SQL 在样例和完整判题行上均严格匹配期望结果（行序敏感），参考解通过、上述 3 个错解全部被拒绝；且数字局限说明合格。

---

## 1-09 变体 B：关联委托进度更新后 24 小时内的对话

### 表结构（虚构）

表 `progress_updates`（委托进度更新表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `update_id` | INTEGER | 进度更新编号 |
| `firm_id` | TEXT | 哪一家律所 |
| `matter_id` | INTEGER | 对应的委托编号 |
| `update_hour` | INTEGER | 发出进度更新的时刻（统一小时计数） |

表 `conversations`（结构同正题：`conv_id`、`firm_id`、`matter_id`、`conv_hour`、`topic`）。

### 题面
1. 写一条 SQL：关联 `conversations` 与 `progress_updates`（按 `matter_id` 和 `firm_id` 关联），筛出发生在**进度更新后 24 小时内**（`conv_hour >= update_hour` 且 `conv_hour <= update_hour + 24`）的对话，按 `firm_id` 分组，统计每家律所的对话数 `after_update_count`。返回 `firm_id`、`after_update_count`，按 `after_update_count` 从高到低排序，相同时按 `firm_id` 升序排序。
2. 用一句话说明：这个数字低，能不能直接说明“律所的进度更新功能没人用”？为什么？

### 样例数据（学员可见）

表 `progress_updates`：

| update_id | firm_id | matter_id | update_hour |
| --- | --- | --- | --- |
| 1 | f1 | 40 | 80 |
| 2 | f3 | 50 | 120 |
| 3 | f3 | 51 | 160 |

表 `conversations`：

| conv_id | firm_id | matter_id | conv_hour | topic |
| --- | --- | --- | --- | --- |
| 41 | f1 | 40 | 90 | matter_status |
| 42 | f1 | 40 | 70 | matter_status |
| 43 | f3 | 50 | 125 | matter_status |
| 44 | f3 | 50 | 144 | fee_info |
| 45 | f3 | 51 | 170 | matter_status |
| 46 | f3 | 50 | 150 | matter_status |

### 隐含判题行（判题器与样例合并运行）

表 `progress_updates` 隐含行：

| update_id | firm_id | matter_id | update_hour |
| --- | --- | --- | --- |
| 4 | f2 | 60 | 200 |

表 `conversations` 隐含行：

| conv_id | firm_id | matter_id | conv_hour | topic |
| --- | --- | --- | --- | --- |
| 47 | f2 | 60 | 220 | matter_status |
| 48 | f1 | 40 | 110 | matter_status |

### 参考解

```sql
SELECT
  u.firm_id,
  COUNT(*) AS after_update_count
FROM conversations c
JOIN progress_updates u
  ON c.matter_id = u.matter_id
 AND c.firm_id = u.firm_id
WHERE c.conv_hour >= u.update_hour
  AND c.conv_hour <= u.update_hour + 24
GROUP BY u.firm_id
ORDER BY after_update_count DESC, u.firm_id ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('f3', 3)`、`('f1', 1)`。
- 样例 + 隐含判题行：`('f3', 3)`、`('f1', 1)`、`('f2', 1)`。

### 数字局限说明参考（目标 `1.B.2`）
不能。更新后 24 小时内追问少，反而可能说明进度更新写得很清楚、当事人不需要再追问，不能单看追问数低就认为功能没人用。

### 典型错解与三段反馈

**典型错解 1：漏写上限 `<= u.update_hour + 24`**
```sql
SELECT
  u.firm_id,
  COUNT(*) AS after_update_count
FROM conversations c
JOIN progress_updates u
  ON c.matter_id = u.matter_id
 AND c.firm_id = u.firm_id
WHERE c.conv_hour >= u.update_hour
GROUP BY u.firm_id
ORDER BY after_update_count DESC, u.firm_id ASC;
```
- 错在哪：把超过 24 小时的 `conv_id = 46, 48` 也算了进来。
- 为什么：没有卡 24 小时上界。
- 下次怎么做：区间过滤务必同时写上下界。

**典型错解 2：漏写下限 `>= u.update_hour`**
```sql
SELECT
  u.firm_id,
  COUNT(*) AS after_update_count
FROM conversations c
JOIN progress_updates u
  ON c.matter_id = u.matter_id
 AND c.firm_id = u.firm_id
WHERE c.conv_hour <= u.update_hour + 24
GROUP BY u.firm_id
ORDER BY after_update_count DESC, u.firm_id ASC;
```
- 错在哪：把更新前发生的 `conv_id = 42` 也算进来了。
- 为什么：没限制在更新时刻之后。
- 下次怎么做：加上 `c.conv_hour >= u.update_hour`。

**典型错解 3：完全不写 `ORDER BY`**
```sql
SELECT
  u.firm_id,
  COUNT(*) AS after_update_count
FROM conversations c
JOIN progress_updates u
  ON c.matter_id = u.matter_id
 AND c.firm_id = u.firm_id
WHERE c.conv_hour >= u.update_hour
  AND c.conv_hour <= u.update_hour + 24
GROUP BY u.firm_id;
```
- 错在哪：`f1` 排在了对话数更多的 `f3` 前面。
- 为什么：未按 `after_update_count` 降序排序。
- 下次怎么做：补上 `ORDER BY after_update_count DESC, u.firm_id ASC`。

### 提示（三级逐级解锁）
- 提示 1：把 `conversations` 和 `progress_updates` 按委托和律所关联，卡 24 小时窗口再分组降序。
- 提示 2：`JOIN progress_updates u ON c.matter_id = u.matter_id AND c.firm_id = u.firm_id`，再在 `WHERE` 卡上下界。
- 提示 3：相邻情境局部示范（不涉本关）：把“课程发布表”和“提问表”按 `course_id` 关联，统计发布后 24 小时内的提问数，写法是先连主键再卡时间区间并分组降序。这里不给出本题 SQL。

### 通过判定规则
- SQL 在样例和完整判题行上均严格匹配期望结果（行序敏感），参考解通过、上述 3 个错解全部被拒绝；且数字局限说明合格。

