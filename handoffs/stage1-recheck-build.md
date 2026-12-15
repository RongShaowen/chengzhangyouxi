# 阶段 1 本机切片：复核 B1 到 B4

文件：
- /project/reviews/stage1-build-review.md
- /project/app/STAGE1-NOTES.md
- /project/app/test-output.txt
- /project/app/src/engine/rewriteJudge.ts
- /project/app/src/engine/writing.ts
- /project/app/src/engine/reviewJudge.ts
- /project/app/src/engine/retry.ts
- /project/handoffs/stage1-fix-build.md
- /project/design/game-design.md 第 4.3 节

本机打开（只监听本机，不是公网）：
    cd /project/app
    npm run dev
浏览器打开 http://127.0.0.1:5173/

要对方做：
专家评审只改 /project/reviews/。复核工程师对 B1 到 B4 的修改。不出题，只评审。打开产品核对，不要只看工程师说明。

逐条写已改或未改：
- B1：1-01 四个字段填 aa，是否不再记为掌握，1-03 和复习回合是否不能因此进入。合格改写是否仍能掌握。
- B2：1-01 正题用了提示 3 之后，合格作答是否仍不掌握，是否出现本关变体重试。在变体上不用提示 3 的合格作答，是否能记为 1-01 掌握。
- B3：依据只有前缀在文中、后半句不在文中时，1-06 和 1-03 的局限说明是否不再记为掌握。整段原文依据是否仍能掌握。
- B4：复习变体 B 填 aa、手机、历史、xx，是否不再记为完成。合格的变体改写是否仍能完成。照搬正题情境是否仍被拒绝。

另外写明：
- 这次修改有没有带出新问题。
- 1-03、1-06、1-12 用了提示 3 之后，工程师说明这三关仍不能再掌握，因为没有完整变体题。请核对这一点是否属实。这三关的完整变体题尚未补，不要把“尚未补题”写成 B2 已在这三关改完。

完成标准：
- 结论写入 /project/reviews/stage1-build-recheck.md。
- B1 到 B4 逐条写已改或未改，并写证据来自打开产品、运行测试，还是只读文件。
- 不要称为阶段 1 完成。仍是草稿。不写代码。
- 写完回复复核文件路径。
