# 阶段 1 本机切片：专家评审

文件：
- /project/app/README.md
- /project/app/STAGE1-NOTES.md
- /project/app/test-output.txt
- /project/app/src/content/slice.json
- /project/handoffs/stage1-implement.md
- /project/curriculum/chapter-1-levels.md
- /project/curriculum/04-diagnostic-and-slice-items.md
- /project/design/game-design.md
- /project/reviews/stage1-vertical-review.md
- /project/qa/stage1-vertical-recheck.md
- /project/BRIEF.md 第 5、6 节

本机打开（只监听本机，不是公网）：
    cd /project/app
    npm run dev
浏览器打开 http://127.0.0.1:5173/
自动化测试：cd /project/app && npm test

要对方做：
专家评审只改 /project/reviews/。按 CPO、数据分析师、Python 工程师、AI 工程师的标准，核对本机切片里的内容、判定和已定规则。不出题，只评审，附来源。

核对：
1. 切片内容是否为清澜科技、清澜助手、面向律所的互联网 AI 法律助手，且与课程和设计中的阶段 1 题目一致。
2. 阶段 1 是否仍为 1-01、1-03、1-06、1-12，加上诊断和一次复习回合。
3. 掌握线是否落实：决策关达到要求才掌握；SQL 和 Python 测试用例全过才掌握；写作量表 ≥4/5，且作文已提交、每个计分维度引用或摘出原文。只写「见正文」不算依据。
4. 1-03 的查询结果和「这个数字不能证明什么」是否分开判定。
5. 代码题参考解是否通过，至少 2 个典型错解是否被拒绝。D0-S2 是否包含同一用户两次 ask 的隐藏行。Python 单元测试若用的是本机 python3，浏览器 Pyodide 的核对要分开写，没跑过的不要标成已验证。
6. 复习是否从变体抽题，照搬正题情境是否不能通过。
7. 用了提示 3 才完成的这一次是否不算掌握。
8. 切片打开顺序，以及未交付中间关不记完成。
9. 阶段 1 是否没有启用 AI 评分。
10. sql.js 和 Pyodide 是否在本地包内。没核对的工程项标暂无法验证。

完成标准：
- 结论写入 /project/reviews/stage1-build-review.md。
- 总体写通过或打回。打回时逐条写文件、位置和问题。
- 写明哪些结论来自打开产品或运行测试，哪些只来自阅读文件。
- 不要称为阶段 1 完成。仍是草稿。不写代码。
- 写完回复评审文件路径。
