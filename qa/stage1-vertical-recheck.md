# 垂类改写后修改的复核

负责人：试玩测试  
状态：草稿。只报问题，未改课程或设计文件。不写代码。  
视角：非技术背景的新手。现在没有可玩版本。以下结论来自阅读文档，不是已经试玩过产品。  
依据：`/project/handoffs/stage1-vertical-recheck-qa.md`、`/project/qa/stage1-vertical-qa.md`、`/project/DECISIONS.md`「2026-12-14 垂类改写后的试玩问题」。  
复核时间：2026-12-14 15:01（Asia/Shanghai）

## 本次看过的文件

- `/project/qa/stage1-vertical-qa.md`
- `/project/DECISIONS.md`「2026-12-14 垂类改写后的试玩问题」
- `/project/curriculum/chapter-1-levels.md`（14:59:53）
- `/project/curriculum/04-diagnostic-and-slice-items.md`（14:59:53）
- `/project/design/game-design.md`（14:59:57）

## V-1 1-01 开口的人：已改

- `/project/design/game-design.md` 第 68 行：打开后直接看到，大律所的接待律师在群里说“你们助手得加个导出按钮”。导出是交给主办律师核对。
- `/project/curriculum/chapter-1-levels.md` 第 165 行，以及 `/project/curriculum/04-diagnostic-and-slice-items.md` 第 136 行：说话的仍是接待律师。
- 题目草稿第 138、146 行：导出是交给主办律师核对。与设计一致。

## V-2 1-01 显示标题：已改

三份文件里的 1-01 标题都是「律所要个导出按钮」，没有再出现「客户要个导出按钮」。

- `/project/design/game-design.md` 第 64、85、149、170、195 行。
- `/project/curriculum/chapter-1-levels.md` 第 118、162 行。
- `/project/curriculum/04-diagnostic-and-slice-items.md` 第 134 行。

## V-3 诊断 SQL 的白话说明：已改

- `/project/curriculum/04-diagnostic-and-slice-items.md` 第 34 行：`event_id` 是这一条事件的编号。`user_id` 是做这件事的用户。`event_name` 是这件事的名称。`day` 是发生的日期。`open` 是打开助手，`ask` 是提问。
- 这句没有给出查询写法。

## V-4 kind 的白话说明：已写

裁定是不打回，只要求用白话说明 `kind` 的三个值。

- `/project/curriculum/04-diagnostic-and-slice-items.md` 第 243 行：`kind` 已经标明这一条属于哪一类，不要求你自己判断未标注的原话属于哪一类。`kind` 的三个值：`fact` 是事实，`user_explain` 是用户解释，`our_guess` 是我方推断。

## V-5 1-12 正题条目数：已改

- `/project/curriculum/chapter-1-levels.md` 第 260 行：律所接待律师粘来 5 条原话。
- `/project/design/game-design.md` 第 238 行：用列表整理 5 条律所原话。
- `/project/curriculum/04-diagnostic-and-slice-items.md` 第 243 行：共 5 条。样例仍是 5 条。

## 新问题

这次修改没有带出新的说不清、仍像电商，或不按说明也能蒙混的写法。这三份文件里没有商家、买家、订单、店铺、电商、澄湾、北辰。

仍是草稿，不称为完成。
