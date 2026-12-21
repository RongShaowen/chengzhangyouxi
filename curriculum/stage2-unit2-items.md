# 阶段 2 单元 2 题库草稿：1-07 至 1-12 与单元 2 跳级测验（U2-SKIP / U2-SKIP-B）

负责人：课程设计师  
状态：**待专家复核**（已按第 1 轮专家评审意见修订全部必改项与建议项，待第 2 轮复核，不得称为完成，不写代码，不部署公网）。  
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
| 18 | f2 | 3 | 220 | matter_status |

### 隐含判题行（判题器与样例合并运行）

表 `matters` 隐含行：

| matter_id | firm_id | created_hour |
| --- | --- | --- |
| 5 | f1 | 150 |

表 `conversations` 隐含行：

| conv_id | firm_id | matter_id | conv_hour | topic |
| --- | --- | --- | --- | --- |
| 19 | f1 | 5 | 150 | case_material |
| 20 | f2 | 3 | 265 | matter_status |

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
不能。这只统计了建立委托后 24 小时内发生的对话条数，发生在建立之后而不是之前，不能证明是助手促成了委托，也没有区分这些对话是顺利推进还是出错追问。另需注意数据口径：本题 `matters` 表按 `(firm_id, matter_id)` 唯一，若实务中同一委托对应多条事件记录，直接 `JOIN` 后 `COUNT(*)` 会重复计算同一对话，需先确认主键粒度或改用 `COUNT(DISTINCT c.conv_id)`。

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
- 错在哪：把超过 24 小时的对话（如 `conv_id = 16, 17, 20`）也算进了结果。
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
- 错在哪：把建立委托之前发生的对话（`conv_id = 12`，`95 < 100`；以及 `conv_id = 18`，`220 < 240`）也算了进来。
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
- 错在哪：`f2` 下同一家律所有多个委托，只按 `firm_id` 关联会把属于 `matter_id = 3` 的 `conv_id = 18`（发生于 `220`，早于 `matter_id = 3` 的建立时刻 `240`）误连到同律所的 `matter_id = 2`（窗口 `200–224`），导致 `f2` 在样例与合集上均多算 1 条。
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
不能。24 小时内对话多只说明发出请求后有跟进对话，可能是当事人正常提交材料确认，也可能是询问其他进度，必须抽看对话内容才能判断是否难懂。另需注意：若同一委托发出过多条补交资料请求，直接 `JOIN` 后 `COUNT(*)` 会重复放大同一对话，实务中需先确认主键粒度或改用 `COUNT(DISTINCT c.conv_id)` 去重。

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
不能。更新后 24 小时内追问少，反而可能说明进度更新写得很清楚、当事人不需要再追问，不能单看追问数低就认为功能没人用。另需注意：若同一委托有多条进展更新记录，直接 `JOIN` 后 `COUNT(*)` 会把同一条对话重复计入，实务中需先确认主键粒度或改用 `COUNT(DISTINCT c.conv_id)` 去重。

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

---

# 四、1-10　情境决策　指标下跌先查什么

- 编号与题型：`1-10`，情境决策（单元 2 第 4 关）。
- 目标：`1.B.2`（指标下跌时，按口径、样本构成、产品与知识库变更的顺序排查，并说出单一数字不能证明什么）。
- 掌握线：决策 ≥80%（每题 5 步，每步 1 分，答对 **≥4/5** 且本次未使用提示 3 计为掌握）。
- 过程反馈与结算说明：每步的「随后看到」「人物反应」「三段反馈」只作当步过程反馈，不累加计入公司指标；公司指标统一按关结算，不扣现金。
- 变体方向（按 `chapter-1-levels.md`）：正题为「自动解决率周环比下降」；变体 A 为「周留存率下跌」；变体 B 为「平均响应时长上升」。

## 1-10 正题：自动解决率周环比下降，先查什么

### 情境
周一早会，仪表盘显示清澜助手的「自动解决率」周环比下降了 8 个百分点。律所支持主管乔麦说有两家律所刚在群里抱怨答非所问。林澄问：“是不是上周模型退步了，要不要马上回滚？”你有 5 次关键判断机会。

### 5 个计分决策步骤与过程反馈

#### 第 1 步（排查顺序：先查埋点与口径）
- **选项 A**：立刻通知苏棠把模型版本和系统提示词全部回滚到两周前，省得客户投诉继续发酵、影响下个月续费。
  - 随后看到：还没查清指标为什么掉，就仓促回滚了线上配置。
  - 人物反应：苏棠说上周根本没换模型，回滚反而把刚修好的检索规则撤掉了。
  - 三段反馈：错在哪——没核对指标口径和根因就动手回滚；为什么——指标下跌有时来自统计口径或埋点变更，盲目回滚会引入新故障；下次怎么做——先查埋点与统计口径有没有变动。
- **选项 B（得分项）**：先找韩舟核对「自动解决率」的分子分母口径和埋点，确认这周有没有改过统计方式。
  - 随后看到：韩舟查完说埋点正常，分子分母口径与上周一致，排除统计假下跌。
  - 人物反应：林澄点头说先排除假警报是对的。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——在分析业务原因前先确认数据口径没变，避免把统计差异当成产品事故；下次怎么做——指标异常第一步永远是核对口径与埋点。
- **选项 C**：马上群发问卷给所有签约律所，请每位接待律师把过去一周不满意的对话逐条截屏发到支持群里一起复盘。
  - 随后看到：客户还没收到解释就被要求整理截图，群里抱怨声反而更大。
  - 人物反应：乔麦提醒，还没查内部数据就惊动全部律所太草率。
  - 三段反馈：错在哪——内部口径和数据都还没看就向外扩散；为什么——既打扰客户，又拖慢定位速度；下次怎么做——先完成内部口径与数据拆解，再针对性回访。

#### 第 2 步（排查样本构成与分群变化）
- **选项 A（得分项）**：按律所和咨询主题拆开看，确认下跌是全局普降，还是集中在某几家新律所或某一类主题。
  - 随后看到：拆分后发现老律所解决率没掉，下跌集中在两家刚接入的劳动争议律所。
  - 人物反应：乔麦马上认出，正是那两家在群里抱怨的律所。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——均值掩盖了分群差异，拆律所和主题能快速看出是结构变化还是全局退化；下次怎么做——确认口径无误后，按用户群、产品模块或主题拆样本。
- **选项 B**：直接拿全体律所合并后的 8 个百分点均值去算本月流失风险，写一份“全平台体验全面下滑”的预警通报。
  - 随后看到：把局部问题写成全局事故，引发团队恐慌。
  - 人物反应：林澄看完准备停掉所有新功能开发。
  - 三段反馈：错在哪——只看整体均值不拆样本结构；为什么——新客占比上升或单一主题激增都会拉低整体均值；下次怎么做——任何整体指标变化都要拆维度看分布。
- **选项 C**：把那两家新接入律所的对话记录直接从仪表盘里剔除掉，让大盘的自动解决率恢复成上周持平的好看曲线。
  - 随后看到：报表变好看了，但两家新律所的真实报错被藏了起来。
  - 人物反应：乔麦急了，说客户明天还要追问为什么答非所问。
  - 三段反馈：错在哪——为了报表好看手工剔除真实样本；为什么——隐藏异常只会让问题继续伤害客户；下次怎么做——拆分对比新老样本，而不是删掉异常样本。

#### 第 3 步（核对产品、知识库与提示词变更）
- **选项 A**：不用查上周的发布和知识库记录，直接安排韩舟重写整个导出和咨询接口，顺便把老代码重构一遍。
  - 随后看到：团队偏离了真实问题，进入无依据的大改。
  - 人物反应：韩舟问“都没定位到哪一步变更引起，为什么要重写接口？”。
  - 三段反馈：错在哪——未核对变更记录就直接启动大改；为什么——8 人团队不能靠猜测拍脑袋改代码；下次怎么做——先对照下跌时间点核对近期发布、知识库与提示词变更。
- **选项 B**：只听支持群里的口头转述，认定一定是当事人问得太奇怪，不用看知识库文档和近期上线记录。
  - 随后看到：错过了上周五刚导入的旧版劳动争议文档。
  - 人物反应：苏棠在日志里发现检索命中了未清洗的旧文档。
  - 三段反馈：错在哪——把原因推给用户，跳过核查近期变更；为什么——不查上线与知识库变更记录就找不出可控根因；下次怎么做——沿着时间线核对代码发布、提示词和知识库更新。
- **选项 C（得分项）**：对照下跌日期，核查近期上线记录、提示词改动，以及这两家律所新导入的知识库文件。
  - 随后看到：发现这两家律所周四刚导入一份未分段的扫描件，导致检索命中率骤降。
  - 人物反应：苏棠和韩舟立刻锁定了最小修复范围。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——用时间线对齐数据变化与系统/内容变更，低成本找到真实根因；下次怎么做——拆完样本后，立刻核对对应时间点的变更记录。

#### 第 4 步（判断单点抱怨与全局数据的关系）
- **选项 A（得分项）**：说明两家律所抱怨与分群下跌能互相印证，但仍需抽查 10 条失败日志，确认是否还有其他律所导入了同类扫描件。
  - 随后看到：抽查发现还有 1 家律所也有同类文档，提前避免了后续投诉。
  - 人物反应：乔麦说这次排查既准又不漏。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——把定性抱怨、定量分群和日志抽检串起来，既不夸大也不漏查；下次怎么做——数据异常与客户抱怨对上后，再做小样本日志核对确认覆盖面。
- **选项 B**：既然只有两家新律所出问题，就把这事定性成“客户自己上传文件不规范”，不用再查其他律所也不做任何提示。
  - 随后看到：其他律所后续上传扫描件时继续踩坑。
  - 人物反应：林澄问“别的律所传扫描件也会坏，我们不管吗？”。
  - 三段反馈：错在哪——查出局部原因后直接甩给客户，不评估共性风险；为什么——单个客户踩的坑往往代表一类输入盲区；下次怎么做——确认局部根因后，评估其他客户是否会遇到同类场景。
- **选项 C**：因为群里两家律所在抱怨，就直接宣布清澜助手的法律问答引擎存在严重架构缺陷，建议下个月暂停所有律所签约。
  - 随后看到：依据不足就做出过度反应。
  - 人物反应：林澄觉得结论远远超出了现有证据。
  - 三段反馈：错在哪——从局部现象推导出超出证据的全局结论；为什么——两家律所的扫描件问题不能证明整体架构失效；下次怎么做——结论严格对齐已验证的证据范围。

#### 第 5 步（给出带局限声明的汇报结论）
- **选项 A**：向林澄汇报“问题已经查清并彻底解决，下周自动解决率一定会反弹回升 10 个百分点以上，不会再有客户抱怨”。
  - 随后看到：把尚未验证的修复效果写成了保票。
  - 人物反应：林澄反问“还没重跑测试，凭什么保证反弹 10 个百分点？”。
  - 三段反馈：错在哪——对未验证的修复做出过度承诺；为什么——数据排查只能说明当前下跌的直接原因，不能保证未来不再出现其他波动；下次怎么做——汇报时明确区分已查明的事实、待验证的修复效果和数字局限。
- **选项 B（得分项）**：汇报已确认的口径、分群与扫描件根因，同时说明：解决率下降只反映未转人工比例变低，不能单靠它判断回复是否准确，需配合抽检验证修复效果。
  - 随后看到：团队清楚下一步先清洗扫描件并抽检回复质量。
  - 人物反应：林澄认可这份汇报客观、克制、可执行。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——完整给出了排查证据，并诚实说出“自动解决率”本身的指标局限；下次怎么做——每次用数据下结论时，顺带写清这个数字不能证明什么。
- **选项 C**：只把一张自动解决率折线图截图发进工作群，附一句“大家自己看图，下跌原因还在观察中，下周再说”。
  - 随后看到：既没给排查结论，也没说下一步动作。
  - 人物反应：韩舟和苏棠不知道今天该修什么。
  - 三段反馈：错在哪——只甩图不给拆解结论与局限说明；为什么——PM 的职责是把数据转成可行动的判断，而不是转发图表；下次怎么做——发数据必带口径说明、拆解结论、局限和下一步。

### 提示（三级逐级解锁）
- 提示 1：指标下跌的标准排查顺序是：口径与埋点 → 样本与分群 → 近期变更 → 小样本日志核对 → 带局限声明的结论。
- 提示 2：先排除“统计假下跌”，再看是不是局部结构变化，最后对照变更记录，切忌未查先回滚或只甩均值。
- 提示 3：相邻情境局部示范（不涉本关）：假如一家诊所预约系统的“线上完成率”突然下降，先确认统计口径有没有把取消预约算进分母，再按科室拆看是不是新开的口腔科拉低了均值，而不是立刻重做整个挂号页面。这里只示范前两步思路，不给出本关答案。

---

## 1-10 变体 A：周留存率下跌，先查什么

### 情境
本周看板显示，清澜助手的「律所周留存率」从 72% 跌到了 58%。林澄很紧张，问是不是产品出大问题了。你有 5 次关键判断机会。

### 5 个计分决策步骤与过程反馈

#### 第 1 步（先查口径与统计窗口）
- **选项 A（得分项）**：先找韩舟核对周留存的“活跃”定义与自然周起止时间，确认统计口径和任务跑批是否完整。
  - 随后看到：韩舟检查后发现上周日数据还没跑完，补齐后留存率是 63%，但仍比上周低。
  - 人物反应：林澄松了一口气，说幸好没直接按 58% 惊慌决策。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——先查口径与数据完整性，排除了跑批延迟造成的假跌幅；下次怎么做——看到陡降先查口径、窗口与数据是否跑全。
- **选项 B**：马上召集全员加班做“律所召回活动”，给所有未登录律所连发三天促销提醒和产品更新长文。
  - 随后看到：数据还没跑全就开始群发打扰，部分其实活跃的律所也收到了召回消息。
  - 人物反应：乔麦忙着向活跃律所解释发错了消息。
  - 三段反馈：错在哪——未核对数据完整性和口径就直接行动；为什么——误把数据延迟当真实流失会白耗人力并伤害客户信任；下次怎么做——先核对口径和跑批完整性。
- **选项 C**：直接把上周 72% 的数字改成“异常高点”，在周报里备注本周 58% 属于正常波动、不需要继续排查。
  - 随后看到：真实下跌的 9 个百分点被掩盖了。
  - 人物反应：乔麦说有几家试用律所确实一周没登录了。
  - 三段反馈：错在哪——没查证就把下跌当正常波动放过；为什么——盲目乐观和盲目恐慌一样会漏掉真问题；下次怎么做——先查口径再决定是否属于正常波动。

#### 第 2 步（拆分新老律所样本构成）
- **选项 A**：把新签约律所和老律所混在一起看整体周留存，认为既然都是律所，没必要拆开徒增工作量。
  - 随后看到：看不出到底是老客户流失，还是新试用律所没激活。
  - 人物反应：林澄说“我最关心老客户有没有走，混在一起看不出来”。
  - 三段反馈：错在哪——不拆新老客户分群；为什么——如果上周集中进来一批低意向试用律所，会直接拉低整体留存；下次怎么做——留存变动必拆新老用户群或签约批次。
- **选项 B（得分项）**：把老签约律所与上周新开通试用的律所拆开算留存，同时核对是不是某批次试用律所拉低了整体。
  - 随后看到：老律所周留存仍在 75%，下跌来自上周集中开通的一批 10 家试用律所。
  - 人物反应：林澄和乔麦立刻看清了真正要处理的对象。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——拆批次找到了结构性变化，避免误判老客户大量流失；下次怎么做——留存异常优先按注册/签约批次和客户类型拆解。
- **选项 C**：觉得试用律所本来就不稳定，干脆把所有试用律所永久从留存报表里排除出去，以后只统计续费两次以上的老律所。
  - 随后看到：新客激活断层彻底从视野里消失了。
  - 人物反应：林澄提醒“试用留不住，下个月就没新收入”。
  - 三段反馈：错在哪——通过排除难看的群体掩盖问题；为什么——试用激活恰恰是增长的关键漏斗；下次怎么做——分群展示，而不是删掉分群。

#### 第 3 步（核对产品变更与登录障碍）
- **选项 A**：假定试用律所没留下来一定是价格太贵，直接向林澄申请下周把首月订阅价打五折促销。
  - 随后看到：还没查清他们有没有成功用起来，就先降价。
  - 人物反应：林澄反问“他们连登录都没成功的话，打五折有什么用？”。
  - 三段反馈：错在哪——跳过产品与使用过程排查直接猜价格原因；为什么——无依据降价会直接损伤毛利；下次怎么做——先查近一周上线改动和试用律所的实际使用记录。
- **选项 B**：不看后台登录与引导日志，直接让苏棠把法律问答模型换成参数更大的版本，以为效果更好就能留住人。
  - 随后看到：推理成本上升，但试用律所还是没登录。
  - 人物反应：苏棠说“这些试用账号根本没发起过一次提问”。
  - 三段反馈：错在哪——未核查使用断点就盲目换模型；为什么——成本增加却没打中问题所在；下次怎么做——先查近一周发布记录和目标批次的真实事件日志。
- **选项 C（得分项）**：查近一周的登录、账号开通和引导流程改动，并看这 10 家试用律所停在了哪一步。
  - 随后看到：日志显示其中 7 家卡在首次上传律所知识库文档时报错，之后就没再回来。
  - 人物反应：韩舟立刻复现了上传大文件超时的缺陷。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——沿着目标分群的行为日志和近期变更定位了真实卡点；下次怎么做——分群锁定异常群体后，查该群体的真实操作日志与近期改动。

#### 第 4 步（排除外部日历与工作日因素）
- **选项 A（得分项）**：同时核对本周是否包含法定节假日或开庭集中周，确认是否存在工作日减少的叠加影响。
  - 随后看到：本周工作日正常，排除了假期造成的自然回落。
  - 人物反应：团队对“上传超时导致试用流失”的判断更有把握。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——排除了外部日历干扰，防止把周期波动误当产品缺陷；下次怎么做——做周环比分析时，随手核对工作日天数和节假日。
- **选项 B**：认为只要看到有 7 家上传报错，就完全不用管工作日或外部环境，甚至不用再看其他 3 家为什么没回来。
  - 随后看到：漏掉了另外 3 家其实是等待合伙人审批开通权限。
  - 人物反应：乔麦补充说有 3 家根本还没到上传那一步。
  - 三段反馈：错在哪——找到一个原因后就停止排除其他因素；为什么——指标变化常是多因素叠加，漏掉外部或流程因素会高估单次修复的效果；下次怎么做——主因清晰后仍核对日历与其他子样本。
- **选项 C**：在没查任何日历的情况下，直接在周报里写“受本周律所普遍外出开庭影响，留存率自然下滑属行业常态”。
  - 随后看到：用编造的外部借口掩盖了产品上传报错。
  - 人物反应：韩舟说“上传超时明明是我们的 bug”。
  - 三段反馈：错在哪——无证据编造外部理由；为什么——把未验证的猜测当结论会耽误缺陷修复；下次怎么做——外部因素必须查证，不能当免责借口。

#### 第 5 步（给出带局限声明的结论与下一步）
- **选项 A**：汇报“只要修好上传超时，下周整体留存率就会立刻回到 80% 以上，试用律所将全部转化为正式付费客户”。
  - 随后看到：做出了毫无依据的转化承诺。
  - 人物反应：林澄问“修好上传就能保证全部付费吗？”。
  - 三段反馈：错在哪——过度外推修复效果；为什么——修好上传只能消除当前登录后的第一步阻塞，不能保证留存和付费转化必然达标；下次怎么做——写清修完能验证什么、不能证明什么。
- **选项 B（得分项）**：汇报口径补跑结果、老律所稳定与试用上传超时根因，并说明：周留存只反映是否再次打开，不能证明回答质量满意，修完上传后需跟踪次周复访与问答满意度。
  - 随后看到：研发优先修上传超时，支持跟进受影响的 7 家律所，后续盯复访与满意度。
  - 人物反应：林澄认可排查严谨，排期清晰。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——说清了已查明事实、修复动作，也点明了周留存的指标局限；下次怎么做——用留存汇报时，同时说明它不代表质量或付费。
- **选项 C**：只告诉林澄“老律所没掉，不用管了”，不提 7 家试用律所上传报错的事，省得增加本周研发负担。
  - 随后看到：新客通道持续漏水。
  - 人物反应：乔麦下周继续收到新律所抱怨无法上传资料。
  - 三段反馈：错在哪——报喜不报忧，隐藏局部高危缺陷；为什么——不解决新客阻塞会直接拖累增长；下次怎么做——如实呈现分群差异和下一步修复计划。

### 提示（三级逐级解锁）
- 提示 1：五步依次检查：口径与跑批完整 → 新老分群 → 近期改动与断点日志 → 日历/外部因素 → 带局限声明的结论。
- 提示 2：看到整体留存骤降，先确认数据跑全没、再拆新老客户，切忌未查先发促销或直接剔除难看样本。
- 提示 3：相邻情境局部示范（不涉本关）：假如一家健身房 App 的周留存下跌，先查周日同步任务有没有延迟，再拆老会员和刚领体验卡的新用户，而不是马上全场发优惠券。这里只示范前两步，不给出本变体答案。

---

## 1-10 变体 B：平均响应时长上升，先查什么

### 情境
今天早会看板显示，清澜助手的「平均响应时长」从 2.8 秒涨到了 5.6 秒。韩舟还没说话，销售同事已经在群里说“助手突然变卡了一倍”。你有 5 次关键判断机会。

### 5 个计分决策步骤与过程反馈

#### 第 1 步（看分布：均值 vs P95 与极值）
- **选项 A**：立刻同意销售的说法，在全员群里发通知宣布“全平台响应速度慢了一倍，全体研发停下手头工作做性能优化”。
  - 随后看到：其实大多数请求依然在 3 秒内，只有极少数超时请求拉高了均值。
  - 人物反应：韩舟查完分位数说“中位数还是 2.7 秒，没有全平台慢一倍”。
  - 三段反馈：错在哪——把平均数上涨直接当成所有请求都变慢；为什么——响应时长极易被少数几十秒的超时极值拉高；下次怎么做——看耗时指标先看中位数、P95 和极值分布。
- **选项 B（得分项）**：先同时查中位数（P50）、P95 和最大值，确认是全体请求变慢还是少数极值拉高了均值。
  - 随后看到：P50 仍是 2.7 秒，但 P95 涨到 14 秒，且有 12 条请求耗时超过 45 秒。
  - 人物反应：韩舟说范围一下缩小到这批长耗时请求了。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——用分位数避开了“平均数陷阱”，精准识别出长尾超时；下次怎么做——排查耗时类指标，第一步同时看均值、P50 和 P95。
- **选项 C**：觉得 5.6 秒对法律咨询来说也不算特别慢，直接把看板上的告警阈值从 4 秒调高到 8 秒，让红灯变绿。
  - 随后看到：长尾 45 秒超时继续发生，律师以为页面卡死反复刷新。
  - 人物反应：乔麦反馈有律所抱怨点击后半天没反应。
  - 三段反馈：错在哪——用调高阈值掩盖真实异常；为什么——平均 5.6 秒背后可能藏着十几秒甚至数十秒的卡死；下次怎么做——先查分布，再判断影响，不改阈值掩盖问题。

#### 第 2 步（核对耗时统计口径）
- **选项 A（得分项）**：找韩舟核对耗时埋点的起止点，确认有没有把网络重试、文件解析或等待人工确认的时间算进响应时长。
  - 随后看到：韩舟确认起止点没改，但带附件解析的请求和纯文字请求混在同一个指标里统计。
  - 人物反应：苏棠说“带百页合同附件的解析本来就比纯文字慢”。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——核对起止点与混合口径，避免了把不同类型请求的耗时混为一谈；下次怎么做——排查耗时变化必查计时起止点与是否混入了不同任务类型。
- **选项 B**：不需要问埋点怎么算的，只要看板写了“响应时长”四个字，就默认它是纯模型生成耗时，直接要求苏棠换小模型。
  - 随后看到：换完小模型后回答质量下降，而附件解析耗时依旧超过 40 秒。
  - 人物反应：苏棠无奈地说“慢的根本不是模型生成”。
  - 三段反馈：错在哪——没核对计时口径就把问题归给模型；为什么——响应时长包含输入解析、检索、生成和网络，盲换模型会伤质量；下次怎么做——先核对耗时口径与各阶段拆解。
- **选项 C**：自己凭直觉把超过 30 秒的请求全部视为“网络偶发抖动”忽略掉，重新算一个 2.9 秒的平均数发回群里。
  - 随后看到：忽略了真正导致卡顿的附件解析超时。
  - 人物反应：乔麦说律所下午传大文件时又卡住了。
  - 三段反馈：错在哪——未查明原因就手工删掉极值；为什么——长尾极值往往就是线上故障本身；下次怎么做——极值必须查明来源，不能随意剔除。

#### 第 3 步（按请求类型与律所拆样本）
- **选项 A**：只看全平台合并后的 14 秒 P95，不再按是否带附件、咨询主题或律所拆开，觉得反正都要优化。
  - 随后看到：不知道该优化检索、模型还是附件解析。
  - 人物反应：韩舟说“不拆开我不知道先改哪一段代码”。
  - 三段反馈：错在哪——停在整体分位数，没有继续按任务类型拆解；为什么——不拆维度就无法定位具体瓶颈；下次怎么做——按请求类型（纯文本/带附件）、主题和律所拆样本。
- **选项 B**：只去问在群里发言的销售同事“客户感觉有多慢”，不再查后台日志和各阶段耗时。
  - 随后看到：只收集到更多主观形容，定位毫无进展。
  - 人物反应：林澄问“到底慢在检索还是解析？”。
  - 三段反馈：错在哪——用二手主观转述代替日志拆解；为什么——转述无法区分各环节耗时；下次怎么做——用后台分阶段日志拆出真实瓶颈。
- **选项 C（得分项）**：按纯文字咨询与带附件咨询、以及各律所拆开看，定位这批 45 秒超时集中在哪些请求。
  - 随后看到：12 条超时全部来自两家律所上传超过 50 页的 PDF 证据包，纯文字咨询耗时未变。
  - 人物反应：韩舟和苏棠立刻明确只需优化大 PDF 解析与异步提示。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——拆样本直接锁定了“大 PDF 附件解析”这一具体场景；下次怎么做——任何耗时上升都要按请求特征拆出重灾区。

#### 第 4 步（核对近期变更记录）
- **选项 A（得分项）**：对照超时出现的时间点，核查上周是否调整过附件大小上限、OCR 解析配置或超时重试策略。
  - 随后看到：发现周三刚把单文件上限从 10MB 放宽到 50MB，却没给大文件加分段异步处理。
  - 人物反应：韩舟一拍大腿说“放宽上限时忘了配异步解析”。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——把异常时间点与配置变更对齐，立刻找到直接诱因；下次怎么做——定位到异常场景后，顺着时间线查相关配置与发布记录。
- **选项 B**：跳过查近期配置改动，直接向林澄申请购买十倍算力的云端 GPU 服务器来硬抗所有大文件请求。
  - 随后看到：白白增加高昂开支，同步解析阻塞问题依然存在。
  - 人物反应：林澄说“8 人创业公司不能没查清原因就砸钱买服务器”。
  - 三段反馈：错在哪——未查变更与瓶颈就靠花钱堆硬件；为什么——同步阻塞不是靠加 GPU 就能解决的；下次怎么做——先查近期变更和真实瓶颈，再定最小改动方案。
- **选项 C**：直接把单文件上传上限偷偷改回 1MB，既不查之前谁放宽的，也不提前通知正在传证据包的律所。
  - 随后看到：大律所上传常规证据立刻报错失败。
  - 人物反应：乔麦收到多家律所紧急投诉。
  - 三段反馈：错在哪——未评估影响就粗暴收紧功能；为什么——解决耗时的同时破坏了正常业务；下次怎么做——核对变更背景后，再评估回退或加异步提示等稳妥方案。

#### 第 5 步（给出带局限声明的结论）
- **选项 A**：在群里回复“纯文字咨询速度其实完全没变，平均响应时长翻倍只是个误会，我们不需要做任何改动”。
  - 随后看到：虽然澄清了均值误导，但忽略了大文件用户确实在忍受 45 秒卡顿。
  - 人物反应：乔麦说“传大 PDF 的那两家律所还是卡得用不了”。
  - 三段反馈：错在哪——只否定均值误导，忽略了真实存在的长尾卡点；为什么——P50 正常不等于 P95 和大文件体验正常；下次怎么做——既要纠正均值误读，也要跟进暴露出的真实长尾问题。
- **选项 B（得分项）**：说明纯文字 P50 稳定在 2.7 秒、均值翻倍由 12 条大 PDF 解析超时拉高，同时声明：响应变快本身不能证明回答准确，优化大文件解析后仍需核对解析内容是否漏页。
  - 随后看到：销售知道怎么回复客户，研发也清楚既要提速又要校验解析完整性。
  - 人物反应：林澄认可结论准确、不夸大也不漏风险。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——区分了均值与分位数、给出了根因，并点明了“快不等于准”的指标局限；下次怎么做——汇报性能指标时，同时说明它不能代表内容质量。
- **选项 C**：回复“下周优化完大 PDF 解析后，清澜助手的回答准确率和客户满意度都会同步大幅提升”。
  - 随后看到：把速度优化等同于回答质量提升。
  - 人物反应：苏棠提醒“解析变快不代表问答一定更准”。
  - 三段反馈：错在哪——把响应速度外推成了回答质量结论；为什么——耗时指标只能衡量快慢，不能证明准确度；下次怎么做——严格界定每个指标能证明和不能证明的范围。

### 提示（三级逐级解锁）
- 提示 1：耗时上升先看 P50/P95 与极值，再核对计时口径、按请求类型拆样本、查近期变更，最后写清快慢指标的局限。
- 提示 2：不要被“平均数翻倍”带节奏，也不要因为中位数正常就无视长尾超时。
- 提示 3：相邻情境局部示范（不涉本关）：假如一家快递查询网站“平均查件耗时”涨了一倍，先看 P50 和 P95 是不是被少量跨国件查询拉高，而不是直接宣布全站变慢。这里只示范第一步，不给出本变体答案。

---

# 五、1-11　情境决策　指出哪个指标不能代表成功

- 编号与题型：`1-11`，情境决策（单元 2 第 5 关）。
- 目标：`1.B.2`（识别虚荣/误导指标，说出为什么它不能代表产品成功，并选出更能反映价值的替代指标与局限）。
- 掌握线：决策 ≥80%（每题 5 步，每步 1 分，答对 **≥4/5** 且本次未使用提示 3 计为掌握）。
- 过程反馈与结算说明：每步的「随后看到」「人物反应」「三段反馈」只作当步过程反馈，不累加计入公司指标；公司指标统一按关结算，不扣现金。
- 变体方向（按 `chapter-1-levels.md`）：正题为「用总对话次数证明产品变好」；变体 A 为「用累计点赞数证明回答变准」；变体 B 由 `chapter-1-levels.md` 原定的「提示词字数」微调为「平均回复字数」（对律所 AI 法律助手场景更贴切，也更准确地体现“回复越长不等于越准”的虚荣指标陷阱）。

## 1-11 正题：有人用「总对话次数」证明产品变好

### 情境
月度复盘前，同事整理了一张亮眼的柱状图，上面写着：“清澜助手本月总对话次数环比增长 40%，证明产品体验大幅变好，建议直接放进对外宣传稿里。”林澄把图转给你，问你这个结论站不站得住脚。你有 5 次关键判断机会。

### 5 个计分决策步骤与过程反馈

#### 第 1 步（识别「总对话次数」的误导处）
- **选项 A**：赞同同事的结论，认为对话次数只要涨了 40%，就足以证明律所对清澜助手的回答越来越满意，可以直接写进对外材料。
  - 随后看到：没核实质量就把总量增长当成口碑变好。
  - 人物反应：乔麦提醒，上周工单里答非所问的抱怨其实也涨了。
  - 三段反馈：错在哪——把数量增长直接等同于体验变好；为什么——总对话次数不区分“顺利解决”和“答错后反复追问”；下次怎么做——看到总量指标先问：变差的时候它会不会也跟着涨？
- **选项 B（得分项）**：指出「总对话次数」不能单独证明产品变好，因为它把正常使用、少数律所刷量和答错重试混在一起。
  - 随后看到：团队停下来重新审视这 40% 增长的来源。
  - 人物反应：林澄说“幸好先问了你，差点把虚荣数字发出去”。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——一眼点出了“总对话次数”既受集中度影响又受失败重试影响的本质缺陷；下次怎么做——审查成功指标时，先检查它是否会因体验变差而虚高。
- **选项 C**：认为总对话次数完全没有参考价值，以后在数据看板里彻底删掉这个指标，连服务器调用量也不再统计。
  - 随后看到：韩舟少了估算力和接口成本的基础总量。
  - 人物反应：韩舟说“估成本和算调用量还是需要总次数的”。
  - 三段反馈：错在哪——把“不能代表成功”当成了“完全无用”；为什么——总对话次数适合看规模与成本，只是不能单独拿来证明体验变好；下次怎么做——区分监控/成本指标与成功指标，各司其职。

#### 第 2 步（构造让指标虚高的反例）
- **选项 A（得分项）**：举出具体反例：助手答非所问时，接待律师不得不反复追问三四轮，总对话次数反而会成倍上涨。
  - 随后看到：大家立刻明白“多聊几轮”未必是好事。
  - 人物反应：苏棠查日志发现，有几家律所单次委托进度询问确实反复问了 4 轮。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——用具体业务反例说明失败也能推高总对话次数，比抽象讲道理更有说服力；下次怎么做——检验一个指标是不是虚荣指标，试着举一个“产品变差但指标上涨”的反例。
- **选项 B**：只笼统说一句“总对话次数听起来太基础、不够高级，大厂产品经理一般都不看这种低级指标”。
  - 随后看到：同事觉得你在挑刺，没听懂到底错在哪。
  - 人物反应：林澄问“具体为什么不能用，你能说清楚吗？”。
  - 三段反馈：错在哪——没讲机制，只贴标签；为什么——不说明反例和机理，无法说服团队改口径；下次怎么做——用贴近清澜助手业务的反向场景解释原因。
- **选项 C**：反驳说“对话次数涨 40% 一定是因为后端统计代码写错了、把每条消息重复写入了两次数据库”。
  - 随后看到：未经核查就指责研发代码出错。
  - 人物反应：韩舟查完表证明没有重复写入，讨论陷入僵局。
  - 三段反馈：错在哪——把指标解读错误混淆成代码故障；为什么——即使数据完全准确，总对话次数依然不能证明产品变好；下次怎么做——先区分“数据算错”和“指标选错”。

#### 第 3 步（挑选更能反映产品价值的指标）
- **选项 A**：改用「律师每天停留在清澜助手页面的总分钟数」作为唯一成功指标，觉得停留越久说明工具越有价值。
  - 随后看到：助手慢或答错导致律师花半小时核对，停留时长反而大涨。
  - 人物反应：乔麦说“律所想要的是快点核对完，不是在页面上耗时间”。
  - 三段反馈：错在哪——换成了另一个容易被低效拉高的虚荣指标；为什么——工具类产品里，停留久往往意味着卡顿或难找答案；下次怎么做——效率型法律助手应看任务完成质量与持续复访。
- **选项 B**：改用「助手每次回复的平均字数」作为成功指标，觉得写得越长越像专业法律意见书。
  - 随后看到：模型开始输出大段套话，接待律师反而找不到重点。
  - 人物反应：苏棠说“加长废话很容易，但律师根本不想看”。
  - 三段反馈：错在哪——用输出长度代替问题是否解决；为什么——字数多不代表准确或有用；下次怎么做——围绕律所是否拿到可核对的准确答案来定指标。
- **选项 C（得分项）**：改看「活跃律所周留存率」搭配「抽样回复核对通过率」和「差评/投诉率」，同时看使用广度与回答质量。
  - 随后看到：既有“愿不愿意继续用”，又有“答得准不准”。
  - 人物反应：林澄和苏棠都认可这套组合能真正反映产品有没有变好。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——把留存（持续价值）与核对通过率/差评率（质量底线）配对，避免单一指标失真；下次怎么做——选成功指标时，优先选“反映真实任务完成且不易被坏体验拉高”的组合。

#### 第 4 步（说明替代指标的局限与护栏）
- **选项 A（得分项）**：同时说明：差评率低也不能单独证明零错误，因为很多律师不满意时不会点差评而是直接弃用，因此必须搭配留存和抽样核对。
  - 随后看到：团队没有掉进“只看差评率”的新坑。
  - 人物反应：苏棠赞同每月固定抽样核对 50 条真实咨询。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——看清了替代指标本身的盲区（沉默流失），用多指标互相校对；下次怎么做——提出新指标时，主动说出它的盲区和搭配指标。
- **选项 B**：宣称只要「活跃律所周留存率」和「差评率」这两个指标达标，就说明清澜助手已经完美无缺，以后再也不用抽看具体对话。
  - 随后看到：忽视了指标背后的沉默问题和合规风险。
  - 人物反应：林澄提醒“法律助手出一条严重错答就可能丢掉大律所”。
  - 三段反馈：错在哪——把好指标神化成万能指标；为什么——任何汇总指标都可能掩盖高风险个案；下次怎么做——定量指标必须搭配定性抽检。
- **选项 C**：为了追求万无一失，一口气在主看板上塞进 45 个不同维度的细分指标，要求林澄每天早会全部过一遍。
  - 随后看到：看板密密麻麻，没人知道重点看哪几个。
  - 人物反应：林澄说“45 个数字等于没有重点”。
  - 三段反馈：错在哪——用堆砌指标逃避取舍；为什么——过多指标会稀释注意力；下次怎么做——核心成功指标控制在 2–3 个，配明确护栏即可。

#### 第 5 步（给出对外与对内的稳妥处理）
- **选项 A**：为了不打击同事积极性，同意把“总对话次数涨 40% 证明体验大增”先发出去宣传，等下个月再悄悄改内部看板。
  - 随后看到：对外发出了经不起推敲的结论，后续被客户反问。
  - 人物反应：乔麦反馈有律所看到宣传后吐槽“我上周反复问了四遍才答对，也算你们增长？”。
  - 三段反馈：错在哪——明知口径误导仍放行对外使用；为什么——误导性宣传一旦被现实打脸，会直接伤害律所信任；下次怎么做——对内对外都守住证据边界。
- **选项 B（得分项）**：建议暂缓用总对话次数对外背书体验，先按律所和重问率拆解这 40% 的来源，并在复盘会上改用留存、核对通过率与差评率汇报。
  - 随后看到：复盘会聚焦在真实增长与质量瓶颈上，决策清晰。
  - 人物反应：林澄采纳建议，并让韩舟在看板上把总量指标挪到“规模与成本”区。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——既拦住了虚荣指标误导决策，又给出了拆解旧数、切换新口径的可执行动作；下次怎么做——否定虚荣指标时，同时给出替代口径与下一步查数动作。
- **选项 C**：直接把同事的图表删掉，在群里批评他连基本的数据常识都没有，以后不准再碰看板。
  - 随后看到：团队协作气氛变僵，大家不敢再主动提数据。
  - 人物反应：林澄私下提醒你沟通方式太冲。
  - 三段反馈：错在哪——只否定人，没有给出建设性的拆解与替代指标；为什么——好判断还要靠清晰、合作的沟通落地；下次怎么做——对事不对人，讲清反例并给出更好的指标方案。

### 提示（三级逐级解锁）
- 提示 1：判断虚荣指标看三点：变差时它会不会也涨？它有没有被少数样本或累计值扭曲？换什么更能反映真实价值？
- 提示 2：五步依次完成：指出缺陷 → 举业务反例 → 选替代组合 → 说明新指标局限 → 给出对内对外处理建议。
- 提示 3：相邻情境局部示范（不涉本关）：假如有人用“健身房累计办卡人数”证明大家都在坚持锻炼，反例是很多人办完卡只来过一次，累计数字只增不减；更贴近价值的是月度复训率。这里只示范前两步，不给出本关答案。

---

## 1-11 变体 A：有人用「累计点赞数」证明回答变准

### 情境
周会上，有人展示了一张一直向上翘的折线图：“清澜助手的累计点赞数已经突破 2,000 次，证明我们的法律问答越来越准确！”你有 5 次关键判断机会。

### 5 个计分决策步骤与过程反馈

#### 第 1 步（识别「累计点赞数」的误导处）
- **选项 A（得分项）**：指出「累计点赞数」只会单调递增且没有分母，无法说明回答准确率有没有提升。
  - 随后看到：大家意识到只要产品还在运行，累计数字永远往上走。
  - 人物反应：林澄说“确实，哪怕准确率掉一半，累计点赞也在涨”。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——直击累计指标“只增不减”和“缺少总回复分母”两大硬伤；下次怎么做——看到“累计 XXX 突破多少”，先把它换算成同期比率和趋势。
- **选项 B**：完全认可这个结论，觉得 2,000 次点赞已经是很大的样本量，说明大部分律所对法律问答非常满意。
  - 随后看到：忽略了同期总回复量可能是 50,000 条、差评也在同步增长。
  - 人物反应：乔麦提醒上周差评条数其实也在增加。
  - 三段反馈：错在哪——被绝对累计数字迷惑，没看分母和同期差评；为什么——没有分母的累计值无法衡量比例变化；下次怎么做——质量判断必须看同期比例，不看历史累计值。
- **选项 C**：建议把点赞按钮直接从界面上撤掉，因为点赞数据太容易误导人，以后完全不要收集用户评价。
  - 随后看到：失去了一个低成本的定性反馈入口。
  - 人物反应：苏棠说“点赞和点踩还是能帮我快速挑出样本来看的”。
  - 三段反馈：错在哪——因指标用法不对就砍掉采集入口；为什么——问题在于拿累计值当成功证明，而不是按钮本身；下次怎么做——修正指标口径，保留有用的反馈信号。

#### 第 2 步（指出样本与行为偏差）
- **选项 A**：认为只要页面上有人点过赞，就足以说明每一位使用清澜助手的律师都逐条仔细核对过法条依据并且确认完全零错误。
  - 随后看到：高估了随手点赞的含金量。
  - 人物反应：乔麦说有接待律师只是觉得回复速度快就顺手点了赞。
  - 三段反馈：错在哪——把“点赞”等同于“法条核对无误”；为什么——点赞可能来自语气礼貌或响应快，未必经过主办律师专业核对；下次怎么做——明确用户行为信号和专业准确度之间的差距。
- **选项 B（得分项）**：指出点赞高度集中在少数爱互动的律所或简单寒暄题上，且“回复快”也会获赞，不等于法律结论准确。
  - 随后看到：查表发现 60% 的点赞来自两家律所的接待时间问答。
  - 人物反应：苏棠说“复杂纠纷题几乎没人点赞，反而最容易答错”。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——指出了选择偏差和“快/顺眼≠准”的行为偏差；下次怎么做——分析评价指标时，拆开看是谁在评、评的是哪类题。
- **选项 C**：断言这 2,000 次点赞全都是内部测试人员刷出来的假数据，没有一条来自真实签约律所。
  - 随后看到：还没查账号来源就下武断结论。
  - 人物反应：韩舟查库说测试账号早就被过滤掉了。
  - 三段反馈：错在哪——未经查证直接质疑数据造假；为什么——没有证据的猜测会分散焦点；下次怎么做——先查分布，基于事实讨论偏差。

#### 第 3 步（选出更能衡量「回答变准」的指标）
- **选项 A**：改看「本周新增点赞总数」，觉得只要去掉历史累计基数、只看本周单周的新增绝对点赞数就完全能证明回答变准了。
  - 随后看到：本周接入两家大律所导致总对话翻倍，新增点赞数涨了，但点赞率反而跌了。
  - 人物反应：韩舟算出本周点赞率其实比上周低了 3 个百分点。
  - 三段反馈：错在哪——仍然缺少分母，受流量规模波动干扰；为什么——总对话涨一倍时，即使质量变差，绝对点赞数也可能上升；下次怎么做——衡量质量要看比率与专业核对结果。
- **选项 B**：改看「每次咨询的律师打字总字数」，觉得律师打字少了就说明助手答得更准。
  - 随后看到：律师放弃使用或改发截图也会让打字数变少。
  - 人物反应：乔麦说“有人嫌答不对直接复制给人工了，打字当然少”。
  - 三段反馈：错在哪——选了与准确率因果不清的间接代理指标；为什么——打字少可能代表放弃，而不是满意；下次怎么做——直接衡量回复核对通过率与差评率。
- **选项 C（得分项）**：改看「分主题的抽样人工核对通过率」，搭配「同期点赞率/差评率」和「主办律师复核修改率」。
  - 随后看到：直接对准“法律结论准不准”与“复核要不要大改”。
  - 人物反应：林澄和苏棠都认可这套指标能真实反映回答质量。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——用专业抽检通过率与复核修改率直接衡量准确度，并用同期比率补齐日常监控；下次怎么做——评估 AI 回答质量，专业抽检和修改率远比累计点赞可靠。

#### 第 4 步（说明新指标的局限）
- **选项 A（得分项）**：说明同期点赞率/差评率依然受“大多数对话未评价”的影响，因此必须把未评价占比单独标出来，并坚持固定抽样核对。
  - 随后看到：团队在看板里新增了“评价覆盖率”作为护栏。
  - 人物反应：苏棠说“知道有 85% 没评价，就不会被那 15% 牵着走”。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——指出了低评价覆盖率的盲区，避免用少数评价代表全体；下次怎么做——看任何评价比率时，同时看评价覆盖率。
- **选项 B**：宣称只要把「累计点赞数」换成「本周点赞率」，以后就不再需要主办律师或团队做任何人工抽样核对。
  - 随后看到：漏掉了接待律师看不出、主办律师才发现的细微法条错误。
  - 人物反应：乔麦提醒“接待律师点过赞的回复，主办律师复核时也改过几次”。
  - 三段反馈：错在哪——忽略了点赞率本身的非专业性与低覆盖盲区；为什么——比例指标依然受评价者专业度和覆盖率限制；下次怎么做——线上比率与离线抽检必须配合使用。
- **选项 C**：要求每次对话结束后强制弹窗，必须点完赞或踩才能关闭页面，觉得这样就能拿到 100% 真实准确率。
  - 随后看到：律所嫌弹窗烦人，随手乱点关闭，数据更脏了。
  - 人物反应：乔麦反馈前台律师抱怨弹窗打断接待。
  - 三段反馈：错在哪——用打扰用户的强制弹窗换虚假高覆盖；为什么——被迫随手点出来的评价噪音更大；下次怎么做——保持轻量反馈入口，靠抽样核对补齐真实质量。

#### 第 5 步（给出周会落地方案）
- **选项 A**：在周会上直接把累计点赞数放进“核心质量达成”页，只是在页脚用极小字号加一行“仅供参考”。
  - 随后看到：大家看完还是记住了“点赞破 2,000、质量大涨”的错误印象。
  - 人物反应：下周大家据此放松了知识库核对。
  - 三段反馈：错在哪——保留了误导性的主叙事；为什么——小字免责改不了核心图表传递的错误判断；下次怎么做——直接把主图换成同期比率与抽样核对结果。
- **选项 B（得分项）**：建议把累计点赞数移出质量结论，改用分周的评价覆盖率、差评率，以及本周抽检 30 条复杂咨询的核对通过率来评估是否变准。
  - 随后看到：周会立刻把注意力转到复杂纠纷题的准确率提升上。
  - 人物反应：林澄拍板按这套口径更新周报。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——给出了可落地的替代周报口径和抽检动作；下次怎么做——拆穿虚荣指标后，马上给出下一期就能落地的替换口径。
- **选项 C**：什么替代方案都不提，只要求同事下周自己再想三个新指标回来重新汇报。
  - 随后看到：周会白白拖延了一周，团队没有对齐质量口径。
  - 人物反应：林澄问“那你觉得应该看哪几个数？”。
  - 三段反馈：错在哪——只否决不建构；为什么——PM 需要给出明确可执行的指标定义；下次怎么做——否定虚荣指标时同步提出替代口径与局限说明。

### 提示（三级逐级解锁）
- 提示 1：累计值只增不减且缺分母；点赞还混着“顺手点”和“简单题占比高”的偏差。
- 提示 2：五步依次完成：指累计值无分母 → 指样本与行为偏差 → 换专业核对+同期比率 → 标未评价覆盖率盲区 → 给周会替换方案。
- 提示 3：相邻情境局部示范（不涉本关）：假如一家在线课程用“累计收到小红花数”证明教学变好，缺陷同样是只增不减且缺学员分母，应改看每期课后测验通过率与未提交比例。这里不给出本变体答案。

---

## 1-11 变体 B：有人用「平均回复字数」证明更专业

### 情境
为了提升法律问答专业度，团队调了系统提示词。新版本跑了一周后，有人汇报：“系统提示词扩展到了 1,800 字，助手平均每次回复也从 160 字涨到了 520 字，说明回复明显更专业了，可以全量上线！”你有 5 次关键判断机会。

### 5 个计分决策步骤与过程反馈

#### 第 1 步（识别字数指标的误导处）
- **选项 A**：赞同全量上线，认为法律咨询本来就讲究严谨全面，回复从 160 字涨到 520 字肯定包含了更多有用信息。
  - 随后看到：全量上线后，当事人嫌太长看不懂，接待律师也找不到核心结论。
  - 人物反应：乔麦反馈两家律所抱怨助手“绕来绕去不讲重点”。
  - 三段反馈：错在哪——把字数变长等同于专业度提升；为什么——字数多很可能是堆砌免责套话或重复背景；下次怎么做——先问：字数变长有没有帮律师和当事人更快拿到准确答案？
- **选项 B（得分项）**：指出「提示词字数」和「平均回复字数」都不能代表专业度，它们只衡量长度，不衡量结论准不准、能不能直接用。
  - 随后看到：团队暂停了盲目全量，先抽看实际回复内容。
  - 人物反应：苏棠打开 5 条长回复，发现一半是重复的通用普法套话。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——直接拆穿了“输入/输出变长=更专业”的虚荣指标；下次怎么做——永远把“产出量/长度”与“业务质量”分开看。
- **选项 C**：定一条死规矩“以后清澜助手任何回复一律不能超过 100 字”，觉得只要越短就越专业。
  - 随后看到：复杂纠纷的关键步骤和需带材料被硬生生截断。
  - 人物反应：乔麦说“100 字连材料清单都列不完”。
  - 三段反馈：错在哪——走到了另一个极端，依然在用字数代替质量；为什么——合适长度取决于问题复杂度，不能一刀切；下次怎么做——用信息准确与可用性衡量，不拿字数做唯一标准。

#### 第 2 步（指出长回复带来的反作用）
- **选项 A（得分项）**：指出回复虚长会同时带来三类坏处：掩盖关键结论、拉高模型调用成本与响应时延，且更易夹带未核实的编造法条。
  - 随后看到：韩舟核对账单发现，本周单次对话的 token 成本涨了近一倍，响应也慢了 1.4 秒。
  - 人物反应：林澄皱眉说“花双倍成本生成废话，太不划算了”。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——从用户体验、单位经济成本和幻觉风险三面说明“字数涨”可能是负向信号；下次怎么做——评估 AI 输出变化时，同步看质量、成本和时延。
- **选项 B**：只在会上随口说一句“我个人平时不太喜欢读长段落，满屏文字看着眼晕”，没有结合律所核对场景、调用成本或准确度做任何分析。
  - 随后看到：对方觉得这只是你的个人阅读偏好。
  - 人物反应：同事反驳说“律师平时看合同都很长，不怕长文字”。
  - 三段反馈：错在哪——用个人喜好代替产品与业务依据；为什么——主观偏好没有说服力；下次怎么做——用复核效率、编造风险和调用成本来论证。
- **选项 C**：声称“只要提示词超过 1,000 字，大模型就一定会彻底崩溃报错，所以不能写长提示词”。
  - 随后看到：技术说法明显不实，反而削弱了你的说服力。
  - 人物反应：苏棠纠正说模型上下文远大于 1,000 字。
  - 三段反馈：错在哪——用不准确的技术断言代替指标逻辑；为什么——问题不是字数导致崩溃，而是字数不能证明回答更准；下次怎么做——基于准确事实做产品判断。

#### 第 3 步（选出更能代表「更专业」的指标）
- **选项 A**：改看「每条回复中出现法律专业术语和法条名称的个数」，觉得专业名词和引用条文列得越多就越显得回答权威专业。
  - 随后看到：助手开始在简单接待问题里堆砌生僻术语，当事人完全看不懂。
  - 人物反应：乔麦说“当事人问几点上班，助手扯了一堆民事诉讼法”。
  - 三段反馈：错在哪——换成另一个表面特征指标，照样会诱导堆砌；为什么——术语多不等于切题或准确；下次怎么做——围绕律所核对结果和当事人是否看懂来选指标。
- **选项 B**：改看「系统提示词的版本迭代次数」，觉得改得越勤快说明团队越专业。
  - 随后看到：改了 12 版但没人知道哪一版更准。
  - 人物反应：林澄问“改这么多版，错误率到底降了多少？”。
  - 三段反馈：错在哪——把工作量当成果；为什么——迭代次数不等于效果提升；下次怎么做——看评测样本上的通过率变化。
- **选项 C（得分项）**：改看「评测集关键要点命中率」、「编造法条率为零的比例」以及「主办律师复核无需大改的比例」。
  - 随后看到：专业度被落成了可核查的质量与安全底线。
  - 人物反应：苏棠立刻拿历史 30 条真实脱敏咨询跑了对照评测。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——直接衡量“要点准不准、有没有胡编、律师能不能直接用”；下次怎么做——定义 AI 专业度，先定要点命中、无编造和复核可用率。

#### 第 4 步（声明评测指标的局限与成本护栏）
- **选项 A（得分项）**：说明 30 条离线评测通过率仍受样本代表性限制，不能证明覆盖所有冷门案由，且上线前还需同步设单次调用成本与 P95 时延护栏。
  - 随后看到：团队决定先在 3 家律所小范围灰度，同时盯质量、成本和时延。
  - 人物反应：林澄认可既看质量又守成本和时延底线。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——清楚点出了小样本评测的局限，并补齐了成本与时延护栏；下次怎么做——AI 改动上线前，质量指标要配样本局限声明与成本/时延护栏。
- **选项 B**：认为只要这 30 条测试题全过，就证明新提示词对全中国所有法律问题都能 100% 答对，不用灰度直接全量。
  - 随后看到：全量后在未测过的知识产权案由上出现超长跑题。
  - 人物反应：苏棠说“那 30 条里一条知识产权都没有”。
  - 三段反馈：错在哪——把小样本评测结果过度外推成全局保证；为什么——评测集未覆盖的场景仍可能失败；下次怎么做——明确说明评测样本的覆盖边界。
- **选项 C**：把单次调用成本预算全部放开，说“只要专业度有一点提升，成本涨十倍也不用管”。
  - 随后看到：8 人创业公司的月度模型账单失控。
  - 人物反应：林澄立刻叫停，强调必须看单位经济。
  - 三段反馈：错在哪——忽视成本约束；为什么——商业产品必须在可承受的调用成本内提升质量；下次怎么做——质量指标与成本护栏一起评估。

#### 第 5 步（给出可落地的评审结论）
- **选项 A**：同意先按“回复变长”的理由全量上线，同时口头提醒大家以后尽量写简练一点。
  - 随后看到：没有验收标准的口头提醒毫无约束力。
  - 人物反应：线上依旧充斥着 500 字套话。
  - 三段反馈：错在哪——未达标就放行全量；为什么——没有可核对指标做门槛，质量无法守住；下次怎么做——用对照评测和护栏决定是否上线。
- **选项 B（得分项）**：暂缓全量上线，要求对比新旧两版在同批评测样本上的要点命中率、编造率、复核修改率与单次调用成本，达标后再小范围灰度。
  - 随后看到：对照结果出来后，团队精简掉了 600 字冗余提示词，命中率反而更高且成本回落。
  - 人物反应：苏棠和林澄都认可数据对照省下了一次盲目上线。
  - 三段反馈：对在目标 `1.B.2`；为什么有效——把拍脑袋的“字数更长”替换成同样本对照评测与灰度节奏；下次怎么做——提示词迭代必须同样本对照，不看字数拍板。
- **选项 C**：直接废弃这一周的所有提示词修改，也不跑对照评测，以后禁止团队再调整任何提示词。
  - 随后看到：连其中真正有效的几条约束也被一并扔掉了。
  - 人物反应：苏棠觉得白干了一周。
  - 三段反馈：错在哪——不评测就直接全盘否定；为什么——拒绝虚荣指标不等于拒绝迭代，而是要换对标尺检验；下次怎么做——用正确指标做对照，保留真正有效的改动。

### 提示（三级逐级解锁）
- 提示 1：提示词和回复的字数只反映长度，既不证明准确，还会推高调用成本和时延。
- 提示 2：五步依次完成：指出长度非质量 → 说明成本/时延/套话反作用 → 选命中率/无编造/复核修改率 → 声明小样本局限与成本护栏 → 给对照评测再灰度方案。
- 提示 3：相邻情境局部示范（不涉本关）：假如有人用“医生病历写的字数翻倍”证明看病更专业，问题同样是字数不代表诊断准确，还拖慢接诊效率；应看诊断复核一致率。这里不给出本变体答案。

---

# 六、1-12　Python　用列表整理反馈

- 编号与题型：`1-12`，Python（单元 2 第 6 关，阶段 1 切片关，以下正题与两道变体与 `04-diagnostic-and-slice-items.md` 和 `stage1-retry-variants.md` 保持一致，并补齐隐含边界用例与三段反馈）。
- 目标：`1.F.3`（用 Python 整理列表/字典并单独标出缺失）、`1.B.1`（分开事实、用户解释、我方推断）。
- 环境限制：仅使用 Python 标准库（Pyodide 可直接运行）。
- 掌握线：测试用例全过（样例用例与隐含边界用例全过；参考解通过，典型错解全部被拒绝）；使用提示 3 完成不算掌握。
- 变体方向（按 `chapter-1-levels.md`）：正题整理接待律师粘来的 5 条反馈；变体 A 整理应用商店评论；变体 B 整理工单标题列表。

---

## 1-12 正题：用列表整理律所接待律师粘来的反馈

### 题面
下面是律所接待律师粘来的反馈条目，共 5 条（虚构）。`kind` 已经标明这一条属于哪一类，不要求你自己判断未标注的原话属于哪一类。`kind` 的三个值：`fact` 是事实，`user_explain` 是用户解释，`our_guess` 是我方推断。空字符串 `""` 是缺失条目（注：仅空字符串 `""` 视为缺失，不要求对纯空白字符做 `strip()`）。

写函数 `organize_feedback(items)`，接收列表 `items`，返回一个列表：
- 每一条是一个字典，保留原文 `text`，并带三个分开的字段：`fact`、`user_explain`、`our_guess`，以及布尔字段 `missing`；
- 当 `text` 不为空字符串且 `kind` 属于 `("fact", "user_explain", "our_guess")` 时，原文只放进 `kind` 对应的那一个字段，另外两个字段是空字符串 `""`；
- `text` 为空字符串 `""` 的条目**不要丢掉**，仍放进结果，三个标注字段均为空字符串 `""`，并令 `missing` 为 `True`；其余条目 `missing` 为 `False`；
- 不要把我方推断写进 `fact`。

### 样例用例（学员可见）

```python
items = [
    {"text": "当事人问委托进度，助手回答了收费标准。", "kind": "fact"},
    {"text": "接待律师说：我觉得它根本不懂我们律所。", "kind": "user_explain"},
    {"text": "答非所问可能来自检索没取到委托进度说明。", "kind": "our_guess"},
    {"text": "", "kind": "fact"},
    {"text": "上周有 3 条工单写了答非所问。", "kind": "fact"},
]
```

期望：返回长度为 5 的列表。第 1 条与第 5 条原文在 `fact`；第 2 条在 `user_explain`；第 3 条在 `our_guess`；第 4 条 `missing` 为 `True`，三个标注字段均为 `""`；其余条目 `missing` 为 `False`。

### 隐含边界用例（判题器运行）

```python
hidden_empty = []
hidden_edge = [
    {"text": "", "kind": "our_guess"},
    {"text": "未知分类原话", "kind": "other"},
    {"text": "周二收到 2 条导出失败反馈。", "kind": "fact"},
]
```

期望：
- `organize_feedback(hidden_empty)` 返回 `[]`；
- `organize_feedback(hidden_edge)` 返回 3 条：第 1 条 `missing=True` 且三栏全 `""`；第 2 条 `missing=False` 且三栏全 `""`（不把未知 `kind` 塞进 `fact` 也不报错）；第 3 条 `missing=False` 且 `fact` 为原文。

### 参考解

```python
def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        if item["text"] != "" and item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
```

### 典型错解与三段反馈

**典型错解 1：把推断和解释全都写进 `fact` 字段**
```python
def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": item["text"],
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        result.append(row)
    return result
```
- 错在哪：把 `user_explain` 和 `our_guess` 的原文也写进了 `fact`，没有按 `kind` 分开。
- 为什么：直接赋值 `fact: item["text"]` 会把推测当成事实，违背 `1.B.1`。
- 下次怎么做：先初始化三个字段为空字符串，再根据 `item["kind"]` 把非空原文放进对应的那一个字段。

**典型错解 2：直接丢掉空字符串条目**
```python
def organize_feedback(items):
    result = []
    for item in items:
        if item["text"] == "":
            continue
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": False,
        }
        if item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
```
- 错在哪：遇到 `text == ""` 就 `continue` 跳过，结果少了缺失条目，看不出原始数据里有空记录。
- 为什么：题目要求保留缺失条目并用 `missing: True` 单独标出，丢弃会掩盖数据缺失率。
- 下次怎么做：不要跳过空字符串，保留该字典并设 `missing = (item["text"] == "")`。

**典型错解 3：遇到未知 `kind` 未做检查导致多出非法键**
```python
def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        if item["text"] != "":
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
```
- 错在哪：在隐含边界用例里把 `"other"` 写成了字典里的新键，破坏了统一字段结构。
- 为什么：没有校验 `item["kind"] in ("fact", "user_explain", "our_guess")`。
- 下次怎么做：往字典里按变量名写键之前，先用 `in` 检查它是不是允许的三个字段之一。

### 提示（三级逐级解锁）
- 提示 1：先看每一条的 `kind`，再决定原文放进哪一个字段；空字符串也要留在结果列表里。
- 提示 2：每条先建包含 `text`、`fact`、`user_explain`、`our_guess`、`missing` 五个键的字典，三个分类默认空字符串，再在 `text != ""` 且 `kind` 合法时写入对应键。
- 提示 3：用“内部会议待办”小列表做局部示范，只看怎样跳过一条与当前分类无关的记录、同时不把它从列表里删掉。不使用本关反馈，也不给出本题的字段写法或完整代码。

### 通过判定规则
- 在样例用例与隐含边界用例上全部返回与参考解完全一致的列表；参考解通过，上述 3 个典型错解全部被拒绝。

---

## 1-12 变体 A：整理应用商店评论

### 题面
下面是清澜助手在应用商店里的评论，共 5 条（虚构）。`kind` 已经标明这一条属于哪一类（`fact` 事实、`user_explain` 用户解释、`our_guess` 我方推断），仅空字符串 `""` 视为缺失（不要求对纯空白字符做 `strip()`）。实现函数 `organize_feedback(items)`，规则与返回结构同正题。

### 样例用例（学员可见）

```python
items = [
    {"text": "评论写着：问委托进度，回复的是收费。", "kind": "fact"},
    {"text": "评论者说：我感觉这个助手不懂律所怎么接待当事人。", "kind": "user_explain"},
    {"text": "这条差评可能是因为检索没有取到进度说明。", "kind": "our_guess"},
    {"text": "同一周有 2 条评论提到答非所问。", "kind": "fact"},
    {"text": "", "kind": "user_explain"},
]
```

### 隐含边界用例（判题器运行）

```python
hidden_empty = []
hidden_edge = [
    {"text": "", "kind": "fact"},
    {"text": "未归类评论", "kind": "unknown"},
    {"text": "评论写着：导出后缺少委托编号。", "kind": "fact"},
]
```

### 参考解

```python
def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        if item["text"] != "" and item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
```

### 期望结果
- 样例：5 条都在；第 1、4 条在 `fact`，第 2 条在 `user_explain`，第 3 条在 `our_guess`，第 5 条 `missing=True` 且三栏为空。
- 隐含边界：`hidden_empty` 返回 `[]`；`hidden_edge` 返回 3 条，第 1 条 `missing=True`，第 2 条不新增非法键且三栏为空，第 3 条在 `fact`。

### 典型错解与三段反馈

**典型错解 1：把原文都写进 `fact` 字段**
```python
def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": item["text"],
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        result.append(row)
    return result
```
- 错在哪：评论者的主观解释和我方推断全被写进了 `fact`。
- 为什么：没有按 `item["kind"]` 分栏存放。
- 下次怎么做：根据 `kind` 分别写入 `fact`、`user_explain` 或 `our_guess`。

**典型错解 2：丢掉空字符串评论**
```python
def organize_feedback(items):
    result = []
    for item in items:
        if item["text"] == "":
            continue
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": False,
        }
        if item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
```
- 错在哪：漏掉了第 5 条空评论，导致缺失条目被隐藏。
- 为什么：遇到空字符串直接 `continue` 了。
- 下次怎么做：保留空评论并把 `missing` 设为 `True`。

### 提示（三级逐级解锁）
- 提示 1：先看每一条评论的 `kind`，再放进对应字段；空字符串要保留并标 `missing`。
- 提示 2：三个字段分开初始化为空字符串，只填命中的那一个合法字段。
- 提示 3：用“内部会议待办”小列表做局部示范，只看怎样跳过一条与当前分类无关的记录、同时不把它从列表里删掉。不使用本变体评论，也不给出完整代码。

### 通过判定规则
- 样例与隐含边界用例全过；参考解通过，上述典型错解全部被拒绝。

---

## 1-12 变体 B：整理工单标题列表

### 题面
下面是清澜助手的工单标题，共 6 条（虚构）。`kind` 已经标明这一条属于哪一类（`fact` 事实、`user_explain` 用户解释、`our_guess` 我方推断），仅空字符串 `""` 视为缺失（不要求对纯空白字符做 `strip()`）。实现函数 `organize_feedback(items)`，规则与返回结构同正题。

### 样例用例（学员可见）

```python
items = [
    {"text": "", "kind": "fact"},
    {"text": "委托进度询问被回答成收费标准", "kind": "fact"},
    {"text": "接待律师觉得助手不懂本所流程", "kind": "user_explain"},
    {"text": "标题里的答非所问可能来自检索偏差", "kind": "our_guess"},
    {"text": "上周工单标题 4 次出现材料缺失", "kind": "fact"},
    {"text": "律师说标题看不懂回复在讲什么", "kind": "user_explain"},
]
```

### 隐含边界用例（判题器运行）

```python
hidden_empty = []
hidden_edge = [
    {"text": "", "kind": "user_explain"},
    {"text": "", "kind": "our_guess"},
    {"text": "未知类型标题", "kind": "misc"},
]
```

### 参考解

```python
def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        if item["text"] != "" and item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
```

### 期望结果
- 样例：6 条都在；第 1 条 `missing=True` 且三栏为空，第 2、5 条在 `fact`，第 3、6 条在 `user_explain`，第 4 条在 `our_guess`。
- 隐含边界：`hidden_empty` 返回 `[]`；`hidden_edge` 返回 3 条，前两条 `missing=True`、第 3 条 `missing=False` 且不新增非法键。

### 典型错解与三段反馈

**典型错解 1：把原文都写进 `fact` 字段**
```python
def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": item["text"],
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        result.append(row)
    return result
```
- 错在哪：把工单里的用户解释和我方推断也写进了 `fact`。
- 为什么：没有按 `kind` 区分三类信息。
- 下次怎么做：先判断 `kind` 再写入对应字段。

**典型错解 2：丢掉空字符串工单标题**
```python
def organize_feedback(items):
    result = []
    for item in items:
        if item["text"] == "":
            continue
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": False,
        }
        if item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
```
- 错在哪：第 1 条空标题被删掉，结果只剩 5 条。
- 为什么：用 `continue` 跳过了空字符串。
- 下次怎么做：保留缺失条目并用 `missing=True` 标出。

### 提示（三级逐级解锁）
- 提示 1：核对每条工单标题的 `kind`，分别放进对应字段；空标题不能丢。
- 提示 2：判断 `item["text"] == ""` 填 `missing`，仅当非空且 `kind` 合法时写入对应栏。
- 提示 3：用“内部会议待办”小列表做局部示范，只看怎样跳过一条与当前分类无关的记录、同时不把它从列表里删掉。不使用本变体标题，也不给出完整代码。

### 通过判定规则
- 样例与隐含边界用例全过；参考解通过，上述典型错解全部被拒绝。

---

# 七、单元 2 跳级测验（`U2-SKIP` 首套与 `U2-SKIP-B` 重考套）

## 测验规则（硬性）
- **覆盖目标**：`1.F.2`、`1.B.2`、`1.F.3`、`1.B.1`（完整覆盖单元 2 全部目标）。
- **题型要求**：**必须同时包含 SQL、情境决策、Python 三种题型**，不可用“或”省略任何一种。
- **不复用已有题目**：首套（`U2-SKIP-1/2/3`）与重考套（`U2-SKIP-B1/B2/B3`）均使用独立新情境与新数据，不重复单元 2 任何一关的正题或变体题，两套之间也互不重复。
- **无提示、无 AI 帮助**：测验全程不提供三级提示，不开启 AI 帮助。
- **时长与保存**：单次坐下来上限 20 分钟；未做完可保存，下次从停下的那一步继续，已答题和草稿保留；部分作答不记为完成。
- **通过与重考保留规则（遵循制作人裁定）**：
  1. SQL 题：测试用例全过（样例 + 隐含行严格匹配，行序敏感，参考解通过、典型错解含不写 `ORDER BY` 全部被拒绝），**并且**数字局限说明合格；
  2. 决策题：答对 **≥4/5（≥80%）**；
  3. Python 题：标准库实现，样例与隐含边界用例全过（参考解通过、典型错解全部被拒绝）。
  三种题型全部达标才记为单元 2 完成；未通过时，同一轮重考**保留已达标的题型**（结果页标明此前已达标、予以保留），但**未达标的题型重考必须换同目标新题**（从重考套 `U2-SKIP-B` 抽取对应未达标题型）。通过后解锁单元 3，单元 2 内容仍进入 1、3、7、21 天复习，不跳过 Boss 1、后测（Boss 1 ≥80% 后开放）或作品集。

---

## 首套：U2-SKIP-1　SQL 题（覆盖 `1.F.2`、`1.B.2`）

### 表结构（虚构）

表 `intake_logs`（清澜助手接待入口日志表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `log_id` | INTEGER | 日志编号 |
| `firm_id` | TEXT | 律所编号 |
| `lawyer_id` | TEXT | 律师编号 |
| `channel` | TEXT | 使用入口（`web` 网页端、`mobile` 移动端） |
| `day` | TEXT | 发生日期（格式 `YYYY-MM-DD`） |

### 题面
这一周是 `2026-03-16` 至 `2026-03-22`（含起止两天）。
1. 写一条 SQL：从 `intake_logs` 中取出这一周里 `channel = 'web'` 的记录，按 `firm_id` 分组，统计每家律所的网页端咨询条数 `log_count` 与参与的**不同律师数** `lawyer_count`。返回 `firm_id`、`log_count`、`lawyer_count`，按 `log_count` 从高到低排序，相同时按 `firm_id` 升序排序（无提示）。
2. 用一句话说明：这个查询结果能不能直接证明“移动端入口没人需要、可以下线”？为什么？

### 样例数据（学员可见）

| log_id | firm_id | lawyer_id | channel | day |
| --- | --- | --- | --- | --- |
| 1 | f1 | l1 | web | 2026-03-18 |
| 2 | f1 | l2 | mobile | 2026-03-18 |
| 3 | f2 | l3 | web | 2026-03-16 |
| 4 | f2 | l3 | web | 2026-03-19 |
| 5 | f2 | l4 | web | 2026-03-21 |
| 6 | f3 | l5 | web | 2026-03-14 |

### 隐含判题行（判题器与样例合并运行）

| log_id | firm_id | lawyer_id | channel | day |
| --- | --- | --- | --- | --- |
| 7 | f1 | l2 | web | 2026-03-22 |
| 8 | f4 | l6 | web | 2026-03-23 |
| 9 | f2 | l4 | mobile | 2026-03-20 |

### 参考解

```sql
SELECT
  firm_id,
  COUNT(*) AS log_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM intake_logs
WHERE channel = 'web'
  AND day >= '2026-03-16'
  AND day <= '2026-03-22'
GROUP BY firm_id
ORDER BY log_count DESC, firm_id ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('f2', 3, 2)`、`('f1', 1, 1)`。
- 样例 + 隐含判题行：`('f2', 3, 2)`、`('f1', 2, 2)`。

### 数字局限说明参考（目标 `1.B.2`）
不能。这条查询只统计了一周内的网页端记录，根本没有统计移动端的使用量、使用场景和律所分布，不能据此决定下线移动端。

### 典型错解与三段反馈

**典型错解 1：漏写日期过滤**
```sql
SELECT
  firm_id,
  COUNT(*) AS log_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM intake_logs
WHERE channel = 'web'
GROUP BY firm_id
ORDER BY log_count DESC, firm_id ASC;
```
- 错在哪：把范围之外的 `f3`（`2026-03-14`）和 `f4`（`2026-03-23`）也算进来了。
- 为什么：没有限制 `day` 在 `2026-03-16` 至 `2026-03-22`。
- 下次怎么做：同时写清入口条件和日期范围。

**典型错解 2：没写 `DISTINCT`，把条数当律师数**
```sql
SELECT
  firm_id,
  COUNT(*) AS log_count,
  COUNT(lawyer_id) AS lawyer_count
FROM intake_logs
WHERE channel = 'web'
  AND day >= '2026-03-16'
  AND day <= '2026-03-22'
GROUP BY firm_id
ORDER BY log_count DESC, firm_id ASC;
```
- 错在哪：`f2` 的律师数算成了 3，实际只有 `l3`、`l4` 两位律师。
- 为什么：`COUNT(lawyer_id)` 不去重。
- 下次怎么做：用 `COUNT(DISTINCT lawyer_id)`。

**典型错解 3：漏写 `channel = 'web'`**
```sql
SELECT
  firm_id,
  COUNT(*) AS log_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM intake_logs
WHERE day >= '2026-03-16'
  AND day <= '2026-03-22'
GROUP BY firm_id
ORDER BY log_count DESC, firm_id ASC;
```
- 错在哪：把 `mobile` 记录也算进了网页端。
- 为什么：漏了入口过滤。
- 下次怎么做：先按 `channel = 'web'` 过滤。

**典型错解 4：完全不写 `ORDER BY`**
```sql
SELECT
  firm_id,
  COUNT(*) AS log_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM intake_logs
WHERE channel = 'web'
  AND day >= '2026-03-16'
  AND day <= '2026-03-22'
GROUP BY firm_id;
```
- 错在哪：`f1` 排在了咨询更多的 `f2` 前面。
- 为什么：缺少 `ORDER BY` 降序。
- 下次怎么做：补上 `ORDER BY log_count DESC, firm_id ASC`。

### 通过判定
- SQL 严格匹配期望结果（行序敏感），参考解通过、上述 4 个错解全部被拒绝；且数字局限说明合格。

---

## 首套：U2-SKIP-2　决策题（覆盖 `1.B.2`）

### 情境
月底汇报时，有人指着看板说：“清澜助手的「累计注册律所数」创历史新高，已经达到 86 家，说明我们的留存和回答质量已经完全过关，下个月可以全力砸钱拉新！”以下 5 个判断逐一作答（每项 1 分，共 5 分，无提示）：

1. **为什么「累计注册律所数」不能证明留存和质量过关？**
   - A. 因为 86 家这个数字还不够大，只要累计注册律所数超过 500 家，就能直接证明留存和回答质量完全过关。
   - B（得分项）. 因为累计注册数只增不减，不反映律所注册后有没有继续活跃、有没有流失或答错。
   - C. 因为注册律所数属于底层工程字段，产品经理汇报时不应看任何数量指标。
   - 三段反馈：
     - 选 A：错在哪——以为数字大就能消除累计指标的缺陷；为什么——哪怕累计 500 家，如果 490 家都流失了，累计值依然好看；下次怎么做——拒绝用只增不减的累计值证明留存和质量。
     - 选 B：对在目标 `1.B.2`；为什么有效——直接指出了累计注册数无法反映活跃留存和回答质量；下次怎么做——看到累计总数先问：流失的人是不是也算在里面？
     - 选 C：错在哪——误把规模指标当成禁用字段；为什么——注册数可以看拉新规模，只是不能证明留存与质量；下次怎么做——分清拉新指标和留存/质量指标。

2. **接下来最该先核对哪项口径问题？**
   - A. 核对看板上的折线图配色是不是足够醒目、标题字号够不够大，方便下周对外路演直接截图使用。
   - B（得分项）. 核对这 86 家有多少是测试/试用账号、有多少是近 30 天实际发起过咨询的活跃付费律所。
   - C. 马上让市场同事把 86 家注册律所的名单全部放进官网首页做成合作客户墙，先放大品牌声量再说。
   - 三段反馈：
     - 选 A：错在哪——关注图表装饰而不是口径真实性；为什么——口径不清时图再好看也会误导决策；下次怎么做——先拆账号类型和活跃定义。
     - 选 B：对在目标 `1.B.2`；为什么有效——先把测试、试用与活跃付费拆清楚，还原真实业务水位；下次怎么做——看客户数先拆测试/试用/付费与活跃状态。
     - 选 C：错在哪——没核实活跃与授权就对外宣传；为什么——把未激活试用账号宣传成成功案例会损害信任；下次怎么做——先查清内部口径再谈对外动作。

3. **如果拆完发现近 30 天活跃律所数环比下降了，第一步该先查什么？**
   - A（得分项）. 先查活跃口径定义与每日跑批数据是否完整，再拆新老律所分群和近期上线改动。
   - B. 不用查任何口径或日志，直接要求全体研发通宵上线三个新功能，靠多加按钮把不活跃的律所重新吸引回来。
   - C. 把近 30 天未登录的律所从库里删除，让活跃占比重新回到 90% 以上。
   - 三段反馈：
     - 选 A：对在目标 `1.B.2`；为什么有效——遵循“口径→分群→变更”的排查顺序；下次怎么做——指标下跌先排假警报，再拆样本和变更。
     - 选 B：错在哪——未定位原因就盲目加功能；为什么——不解决真实卡点只会增加复杂度；下次怎么做——先查因再动工。
     - 选 C：错在哪——靠删样本造好看比例；为什么——掩盖流失只会错失修复时机；下次怎么做——直面流失分群查原因。

4. **要判断“现在适不适合全力砸钱拉新”，最该改看哪组指标？**
   - A. 只看「累计对话总次数」和「平均每次回复字数」，只要这两项都在涨就立刻把全部现金投入拉新推广。
   - B. 只看「累计点赞总数」和「每周开会次数」，点赞多就说明可以大规模扩张。
   - C（得分项）. 看「活跃律所周/月留存率」、「试用转付费率」与「抽样回复核对通过率/差评率」。
   - 三段反馈：
     - 选 A：错在哪——选了两个容易虚高的虚荣指标；为什么——答错重试和废话变长都会推高它们；下次怎么做——用留存、转化与质量核对衡量扩张前提。
     - 选 B：错在哪——用累计值和内部工作量代替客户价值；为什么——无法反映新客来了留不留得住；下次怎么做——紧扣留存、转化和回答质量。
     - 选 C：对在目标 `1.B.2`；为什么有效——同时验证了“留得住、愿付费、答得准”三个扩张前提；下次怎么做——拉新前先用留存与质量确认底盘稳不稳。

5. **汇报这组新指标时，还必须补上哪一句局限声明？**
   - A. 声明只要这组指标本周达标，就百分之百保证下季度续费率达到 100%，不再需要做律所回访和日志抽检。
   - B（得分项）. 声明留存与差评率只反映已有样本趋势，仍受未评价占比和样本规模限制，需配定期抽检与回访。
   - C. 不需要任何局限声明，因为写局限会让林澄觉得数据团队不够自信，干脆只报最亮眼的那个百分数。
   - 三段反馈：
     - 选 A：错在哪——把当前样本趋势过度外推成 100% 保证；为什么——小样本和沉默流失都可能带来后续波动；下次怎么做——写清指标边界。
     - 选 B：对在目标 `1.B.2`；为什么有效——诚实说明样本量与沉默未评价的局限，并给出抽检回访补盲；下次怎么做——汇报数据必带局限声明。
     - 选 C：错在哪——为显自信隐藏盲区；为什么——隐藏局限会导致管理层做出高风险误判；下次怎么做——坦诚界定数字能证明和不能证明的范围。

### 通过判定
答对 **≥4/5（≥80%）** 通过本部分。

---

## 首套：U2-SKIP-3　Python 题（覆盖 `1.F.3`、`1.B.1`）

### 题面
律所回访纪要整理成了一个列表 `notes`（虚构），每条字典含 `note`（原文字符串）和 `kind`（已标明，取值为 `fact` 事实、`user_explain` 用户解释、`our_guess` 我方推断，隐含用例中可能出现其他未知值）。

请仅使用 Python 标准库，编写函数 `summarize_notes(notes)`，返回一个列表：
- 每一条是一个字典，包含 `note`、`fact`、`user_explain`、`our_guess`、`missing` 五个键；
- `note == ""` 时保留该条目，三个分类字段均为 `""`，`missing` 为 `True`（注：仅空字符串 `""` 视为缺失，不要求对纯空白字符做 `strip()`）；
- `note != ""` 时 `missing` 为 `False`，仅当 `kind` 属于 `("fact", "user_explain", "our_guess")` 时把原文放进对应字段，另外两个字段为 `""`（无提示）。

### 样例用例（学员可见）

```python
notes = [
    {"note": "本周 4 家律所复核了劳动争议回复。", "kind": "fact"},
    {"note": "主办律师说：我觉得导出太麻烦所以不想用。", "kind": "user_explain"},
    {"note": "复访下降可能与周三上传超时有关。", "kind": "our_guess"},
    {"note": "", "kind": "fact"},
]
```

### 隐含边界用例（判题器运行）

```python
hidden_empty = []
hidden_edge = [
    {"note": "", "kind": "our_guess"},
    {"note": "待核实备注", "kind": "raw"},
    {"note": "周四共记录 3 条导出报错。", "kind": "fact"},
]
```

### 参考解

```python
def summarize_notes(notes):
    result = []
    for item in notes:
        text = item["note"]
        row = {
            "note": text,
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": text == "",
        }
        if text != "" and item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = text
        result.append(row)
    return result
```

### 典型错解与三段反馈

**典型错解 1：全部写进 `fact`**
```python
def summarize_notes(notes):
    result = []
    for item in notes:
        text = item["note"]
        result.append({
            "note": text,
            "fact": text,
            "user_explain": "",
            "our_guess": "",
            "missing": text == "",
        })
    return result
```
- 错在哪：把用户解释和我方推断也写进了 `fact`。
- 为什么：没有按 `kind` 分栏。
- 下次怎么做：先初始化三栏为 `""`，再按合法 `kind` 填对应栏。

**典型错解 2：丢掉空字符串条目**
```python
def summarize_notes(notes):
    result = []
    for item in notes:
        text = item["note"]
        if text == "":
            continue
        row = {
            "note": text,
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": False,
        }
        if item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = text
        result.append(row)
    return result
```
- 错在哪：把缺失纪要直接跳过删掉了。
- 为什么：未按要求保留并标出 `missing=True`。
- 下次怎么做：保留空字符串并单独标记 `missing`。

**典型错解 3：未校验 `kind` 合法性导致写入非法键**
```python
def summarize_notes(notes):
    result = []
    for item in notes:
        text = item["note"]
        row = {
            "note": text,
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": text == "",
        }
        if text != "":
            row[item["kind"]] = text
        result.append(row)
    return result
```
- 错在哪：在隐含边界用例里往字典里多写了一个 `"raw"` 键。
- 为什么：没检查 `kind` 是否在允许的三个值中。
- 下次怎么做：写入前先检查 `item["kind"] in ("fact", "user_explain", "our_guess")`。

### 通过判定
- 样例用例与隐含边界用例全过；参考解通过，上述 3 个典型错解全部被拒绝。

---

## 重考套（套 B）：U2-SKIP-B1　SQL 题（覆盖 `1.F.2`、`1.B.2`）

用于同一轮跳级重考中 `U2-SKIP-1` 未达标时替换出题（不重复首套与单元 2 各关，无提示）。

### 表结构（虚构）

表 `review_logs`（主办律师复核日志表）：

| 列名 | 类型 | 白话说明 |
| --- | --- | --- |
| `log_id` | INTEGER | 日志编号 |
| `firm_id` | TEXT | 律所编号 |
| `lawyer_id` | TEXT | 主办律师编号 |
| `action` | TEXT | 复核动作（`approve_reply` 核对通过、`edit_reply` 修改回复） |
| `day` | TEXT | 发生日期（格式 `YYYY-MM-DD`） |

### 题面
这一周是 `2026-03-23` 至 `2026-03-29`（含起止两天）。
1. 写一条 SQL：从 `review_logs` 中取出这一周里 `action = 'approve_reply'` 的记录，按 `firm_id` 分组，统计每家律所的核对通过次数 `approve_count` 与参与核对的**不同主办律师数** `lawyer_count`。返回 `firm_id`、`approve_count`、`lawyer_count`，按 `approve_count` 从高到低排序，相同时按 `firm_id` 升序排序。
2. 用一句话说明：这个查询结果能不能直接证明“清澜助手在本周没有出现需要大改的错答”？为什么？

### 样例数据（学员可见）

| log_id | firm_id | lawyer_id | action | day |
| --- | --- | --- | --- | --- |
| 1 | f1 | l1 | approve_reply | 2026-03-24 |
| 2 | f1 | l2 | edit_reply | 2026-03-25 |
| 3 | f3 | l5 | approve_reply | 2026-03-23 |
| 4 | f3 | l5 | approve_reply | 2026-03-26 |
| 5 | f3 | l6 | approve_reply | 2026-03-28 |
| 6 | f2 | l3 | approve_reply | 2026-03-21 |

### 隐含判题行（判题器与样例合并运行）

| log_id | firm_id | lawyer_id | action | day |
| --- | --- | --- | --- | --- |
| 7 | f1 | l2 | approve_reply | 2026-03-29 |
| 8 | f4 | l7 | approve_reply | 2026-03-30 |
| 9 | f3 | l6 | edit_reply | 2026-03-27 |

### 参考解

```sql
SELECT
  firm_id,
  COUNT(*) AS approve_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM review_logs
WHERE action = 'approve_reply'
  AND day >= '2026-03-23'
  AND day <= '2026-03-29'
GROUP BY firm_id
ORDER BY approve_count DESC, firm_id ASC;
```

### 期望结果（顺序敏感）
- 仅样例数据：`('f3', 3, 2)`、`('f1', 1, 1)`。
- 样例 + 隐含判题行：`('f3', 3, 2)`、`('f1', 2, 2)`。

### 数字局限说明参考（目标 `1.B.2`）
不能。这条查询只数了核对通过的次数，没有统计 `edit_reply`（修改回复）的次数和占比，也没有统计根本没经过复核的回复。

### 典型错解与三段反馈

**典型错解 1：漏写日期过滤**
```sql
SELECT
  firm_id,
  COUNT(*) AS approve_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM review_logs
WHERE action = 'approve_reply'
GROUP BY firm_id
ORDER BY approve_count DESC, firm_id ASC;
```
- 错在哪：把范围外的 `f2`（`2026-03-21`）和 `f4`（`2026-03-30`）算进来了。
- 为什么：没有限制日期窗口。
- 下次怎么做：在 `WHERE` 里同时写清动作和起止日期。

**典型错解 2：没写 `DISTINCT`，把次数当律师数**
```sql
SELECT
  firm_id,
  COUNT(*) AS approve_count,
  COUNT(lawyer_id) AS lawyer_count
FROM review_logs
WHERE action = 'approve_reply'
  AND day >= '2026-03-23'
  AND day <= '2026-03-29'
GROUP BY firm_id
ORDER BY approve_count DESC, firm_id ASC;
```
- 错在哪：`f3` 的律师数算成了 3，实际只有 `l5`、`l6` 两位律师。
- 为什么：`COUNT(lawyer_id)` 不去重。
- 下次怎么做：用 `COUNT(DISTINCT lawyer_id)`。

**典型错解 3：漏写 `action = 'approve_reply'`**
```sql
SELECT
  firm_id,
  COUNT(*) AS approve_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM review_logs
WHERE day >= '2026-03-23'
  AND day <= '2026-03-29'
GROUP BY firm_id
ORDER BY approve_count DESC, firm_id ASC;
```
- 错在哪：把 `edit_reply` 也算成了核对通过。
- 为什么：漏了动作过滤。
- 下次怎么做：先按 `action = 'approve_reply'` 过滤。

**典型错解 4：完全不写 `ORDER BY`**
```sql
SELECT
  firm_id,
  COUNT(*) AS approve_count,
  COUNT(DISTINCT lawyer_id) AS lawyer_count
FROM review_logs
WHERE action = 'approve_reply'
  AND day >= '2026-03-23'
  AND day <= '2026-03-29'
GROUP BY firm_id;
```
- 错在哪：`f1` 排在了次数更多的 `f3` 前面。
- 为什么：未按 `approve_count` 降序排序。
- 下次怎么做：补上 `ORDER BY approve_count DESC, firm_id ASC`。

### 通过判定
- SQL 严格匹配期望结果（行序敏感），参考解通过、上述 4 个错解全部被拒绝；且数字局限说明合格。

---

## 重考套（套 B）：U2-SKIP-B2　决策题（覆盖 `1.B.2`）

用于同一轮跳级重考中 `U2-SKIP-2` 未达标时替换出题（无提示）。

### 情境
本周看板显示，清澜助手的「单次咨询平均轮次」突然上涨了 35%。有人马上在群里说：“当事人愿意和助手多聊几轮，说明用户粘性大幅提升了！”以下 5 个判断逐一作答（每项 1 分，共 5 分，无提示）：

1. **为什么「单次咨询平均轮次上涨 35%」不能直接证明粘性提升？**
   - A. 因为 35% 的涨幅还不够显著，只有单次咨询平均轮次翻倍以上才能说明律所和当事人的粘性真正变强了。
   - B（得分项）. 因为多聊几轮既可能是深入咨询，更可能是助手答非所问导致当事人反复重问。
   - C. 因为平均轮次只适用于社交聊天软件，做法律工具的产品团队永远不需要记录任何会话轮次日志。
   - 三段反馈：
     - 选 A：错在哪——轮次越多反而可能错得越惨；为什么——效率型工具里轮次暴涨常意味着兜圈子；下次怎么做——先判断指标上涨有没有可能是体验变差所致。
     - 选 B：对在目标 `1.B.2`；为什么有效——指出了轮次指标的双向歧义，不能单凭上涨报喜；下次怎么做——遇到含义模糊的指标，先列正向和负向两种解释。
     - 选 C：错在哪——否认记录轮次的诊断价值；为什么——轮次可以当诊断信号，只是不能当成功证明；下次怎么做——区分诊断指标和成功指标。

2. **看到这个 35% 涨幅，第一步最该查什么？**
   - A. 立刻把“用户粘性大涨 35%”写进本月投资人进展邮件，并给负责提示词的同事发庆祝消息。
   - B（得分项）. 先查“单次会话切分口径”有没有改，再看 P50/P95 分布是否被少数长对话拉高。
   - C. 马上限制每次咨询最多只能发 3 条消息，强行把平均轮次压回上周的水平让看板恢复平静。
   - 三段反馈：
     - 选 A：错在哪——未查口径和原因就对外报喜；为什么——一旦发现是答错重问会非常被动；下次怎么做——先核对口径与分布。
     - 选 B：对在目标 `1.B.2`；为什么有效——先排除会话超时切分口径变化和极值拉高；下次怎么做——均值异动先查口径、再看分位数。
     - 选 C：错在哪——为了压指标硬砍正常对话轮次；为什么——粗暴限轮次会打断复杂案情咨询；下次怎么做——先查原因再处理。

3. **确认口径没变、且轮次上涨集中在“案件材料补充”主题后，下一步该查什么？**
   - A（得分项）. 查该主题近期提示词/知识库改动，并抽看 10 条高轮次对话看是不是反复问漏或答偏。
   - B. 既然只发生在案件材料补充一个主题里，就不用看对话原文，直接宣布该主题深受当事人欢迎。
   - C. 直接下线“案件材料补充”入口，等下个月有空再重做新流程。
   - 三段反馈：
     - 选 A：对在目标 `1.B.2`；为什么有效——把分群定位、变更核查和原文抽检结合起来找根因；下次怎么做——定位到异常主题后，查变更并抽看原文。
     - 选 B：错在哪——不看原文就按乐观方向解读；为什么——高轮次很可能是在反复纠错；下次怎么做——用小样本原文核实数字含义。
     - 选 C：错在哪——没查明原因就下线核心场景；为什么——破坏律所正常接待；下次怎么做——先查清根因再定最小修法。

4. **要判断这个主题的体验到底变好了还是变差了，最该搭配看哪组指标？**
   - A. 搭配看「累计注册律所数」和「系统提示词总字数」，只要这两项也高就说明体验一定变好了。
   - B. 搭配看「页面平均停留分钟数」和「总对话条数」，用这三项一起证明用户高度沉浸。
   - C（得分项）. 搭配看该主题的「首轮/最终解决率」、「人工转接率」、「差评率」以及抽样核对通过率。
   - 三段反馈：
     - 选 A：错在哪——用两个虚荣指标叠加，仍然看不出答得准不准；为什么——累计值和字数都不衡量任务完成；下次怎么做——配质量与完成指标。
     - 选 B：错在哪——三个指标都会因答错兜圈子而同时虚高；为什么——停留久+条数多+轮次多恰恰可能是卡死表现；下次怎么做——用解决率、转人工和核对通过率交叉验证。
     - 选 C：对在目标 `1.B.2`；为什么有效——用解决率、转接、差评与抽检通过率直接判断多聊几轮是有效追问还是答错重试；下次怎么做——用结果质量指标校准过程活跃指标。

5. **汇报排查结果时，哪一项表述最符合数据纪律？**
   - A. 既然抽看的 10 条里有 8 条是助手没一次问清材料清单，就断言全平台所有案由的问答质量都已全面崩盘。
   - B（得分项）. 说明 10 条抽检显示多轮集中在材料清单分步追问过碎，同时声明小样本抽检不能代表全部案由，修复后需对照复测轮次与解决率。
   - C. 为了显得结论干脆利落，汇报里不提抽检样本只有 10 条，直接把 80% 写成全平台精确错误率。
   - 三段反馈：
     - 选 A：错在哪——把单一主题 10 条抽检外推成全平台崩盘；为什么——超出证据边界；下次怎么做——结论只覆盖已核查的主题与样本。
     - 选 B：对在目标 `1.B.2`；为什么有效——说清了发现、样本局限和修复后的对照复测口径；下次怎么做——抽检结论必写样本量、范围限制与复测标准。
     - 选 C：错在哪——隐瞒样本量把 8/10 包装成全平台精确比率；为什么——会误导排期优先级；下次怎么做——如实写明抽样基数与局限。

### 通过判定
答对 **≥4/5（≥80%）** 通过本部分。

---

## 重考套（套 B）：U2-SKIP-B3　Python 题（覆盖 `1.F.3`、`1.B.1`）

用于同一轮跳级重考中 `U2-SKIP-3` 未达标时替换出题（无提示）。

### 题面
律所支持群摘录整理成了一个列表 `entries`（虚构），每条字典含 `content`（原文字符串）和 `kind`（已标明，取值为 `fact` 事实、`user_explain` 用户解释、`our_guess` 我方推断，隐含用例中可能出现其他未知值）。

请仅使用 Python 标准库，编写函数 `classify_entries(entries)`，返回一个列表：
- 每一条是一个字典，包含 `content`、`fact`、`user_explain`、`our_guess`、`missing` 五个键；
- `content == ""` 时保留该条目，三个分类字段均为 `""`，`missing` 为 `True`（注：仅空字符串 `""` 视为缺失，不要求对纯空白字符做 `strip()`）；
- `content != ""` 时 `missing` 为 `False`，仅当 `kind` 属于 `("fact", "user_explain", "our_guess")` 时把原文放进对应字段，另外两个字段为 `""`（无提示）。

### 样例用例（学员可见）

```python
entries = [
    {"content": "周一有 5 条咨询在上传 PDF 时超时。", "kind": "fact"},
    {"content": "接待律师说：我猜是系统不兼容大文件。", "kind": "user_explain"},
    {"content": "超时可能来自未开启分段解析。", "kind": "our_guess"},
    {"content": "", "kind": "user_explain"},
]
```

### 隐含边界用例（判题器运行）

```python
hidden_empty = []
hidden_edge = [
    {"content": "", "kind": "fact"},
    {"content": "未分类摘录", "kind": "extra"},
    {"content": "周五抽检 20 条回复全部通过。", "kind": "fact"},
]
```

### 参考解

```python
def classify_entries(entries):
    result = []
    for item in entries:
        text = item["content"]
        row = {
            "content": text,
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": text == "",
        }
        if text != "" and item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = text
        result.append(row)
    return result
```

### 典型错解与三段反馈

**典型错解 1：把所有摘录都写进 `fact`**
```python
def classify_entries(entries):
    result = []
    for item in entries:
        text = item["content"]
        result.append({
            "content": text,
            "fact": text,
            "user_explain": "",
            "our_guess": "",
            "missing": text == "",
        })
    return result
```
- 错在哪：把用户解释和我方推断也写进了 `fact`。
- 为什么：未按 `kind` 分栏。
- 下次怎么做：按合法 `kind` 只填入对应的那一个字段。

**典型错解 2：丢掉空字符串条目**
```python
def classify_entries(entries):
    result = []
    for item in entries:
        text = item["content"]
        if text == "":
            continue
        row = {
            "content": text,
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": False,
        }
        if item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = text
        result.append(row)
    return result
```
- 错在哪：遇到空字符串直接 `continue`，结果少了缺失条目。
- 为什么：没有按要求保留缺失行并设 `missing=True`。
- 下次怎么做：保留该条目并标记 `missing = (text == "")`。

**典型错解 3：未校验 `kind` 合法性导致写入非法键**
```python
def classify_entries(entries):
    result = []
    for item in entries:
        text = item["content"]
        row = {
            "content": text,
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": text == "",
        }
        if text != "":
            row[item["kind"]] = text
        result.append(row)
    return result
```
- 错在哪：在隐含边界用例里多写了非法键 `"extra"`。
- 为什么：写入前没校验 `kind` 是否属于允许的三个字段。
- 下次怎么做：先判断 `item["kind"] in ("fact", "user_explain", "our_guess")`。

### 通过判定
- 样例用例与隐含边界用例全过；参考解通过，上述 3 个典型错解全部被拒绝。

---

## 核对记录

- 题量总计：24 道独立题目——6 关常规题（`1-07` 至 `1-12` 各 1 正题 + 2 变体，共 18 题）+ 单元 2 跳级测验首套 `U2-SKIP`（SQL + 决策 + Python，3 题）+ 完整重考套 `U2-SKIP-B`（SQL + 决策 + Python，3 题）。
- 2026-12-21 已在本机用 Python 自带 `sqlite3` 实测全部 11 道 SQL 题（`1-07` 三题、`1-08` 三题、`1-09` 三题、`U2-SKIP-1`、`U2-SKIP-B1`）的样例与隐含判题行：全部 11 个参考解严格匹配期望结果，全部典型错解（含全部 11 题的“不写 `ORDER BY`”）在样例与合集上均被拒绝。此为本机 `sqlite3` 实测，尚未经项目内 `sql.js` 判题器运行。
- 2026-12-21 已在本机用 `python3`（仅标准库）实测全部 5 道 Python 题（`1-12` 三题、`U2-SKIP-3`、`U2-SKIP-B3`）的样例与隐含边界用例：全部 5 个参考解通过，全部典型错解均被拒绝。此为本机 `python3` 实测，尚未经项目内 Pyodide 判题器运行。
- 2026-12-21 已按第 1 轮专家评审意见修订并复测：`U2-C-1` 将 `1-09 正题` 跨委托测试行 `conv_id = 18` 纳入样例并修正错解 3 反馈文案，全部 11 道 SQL 题的 36 条典型错解（含 11 条省略 `ORDER BY`）在样例与合集上均 100% 被拒绝；`U2-C-2` 调整 `U2-SKIP-2` 选项长度后，全部 8 道决策题按原始字数与去标点字数的“每步选最长”及“每步选最短”得分均严格 `< 4/5`；已一并落实 `U2-C-S1`（登记 `1-11 变体 B` 由“提示词字数”微调为“平均回复字数”）、`U2-C-S2`（`1-09` 三题补主键粒度与 `COUNT(DISTINCT c.conv_id)` 提醒）、`U2-C-S3`（5 道 Python 题简注仅空字符串 `""` 视为缺失、不要求 `strip()`）。
- 已核对 `/workspace/project/curriculum/LEVELS.md` 未改动；关卡数量与题型配比未改动；全文零出现旧业务废弃词，保持清澜科技 / 清澜助手（面向律所的互联网 AI 法律助手）设定；按关结算，无逐题扣现金条目。
- 当前状态：**待专家复核**。不称为完成，不写代码，不部署公网。
