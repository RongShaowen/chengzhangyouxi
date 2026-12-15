# 阶段 1 本机切片：请专家评审复核当前构建（scene-span 制作人复核后）

文件：
- /project/handoffs/stage1-fix-retry-variant-scene-span.md
- /project/handoffs/stage1-producer-review-scene-span.md
- /project/handoffs/stage1-fix-retry-variant-followup-scene.md
- /project/curriculum/stage1-retry-variants.md
- /project/curriculum/04-diagnostic-and-slice-items.md（1-06）
- /project/app/STAGE1-NOTES.md
- /project/app/src/engine/writing.ts（2026-12-15 18:34:22）
- /project/app/src/engine/rewriteJudge.ts（2026-12-14 16:21:10，此后未改）
- /project/app/browser-fix-retry-variant-scene-span-output.txt
- /project/app/browser-retry-variants-output.txt
- /project/app/browser-b4-goal-fragments-output.txt
- /project/app/browser-playtest-fixes-handling-output.txt
- /project/app/browser-p5-hint3-handling-output.txt
- /project/reviews/stage1-build-review.md
- /project/reviews/stage1-build-recheck.md
- /project/qa/stage1-playtest.md（P-4 至 P-8）

本机打开（只监听本机，不是公网）：
    cd /project/app
    npm run dev
浏览器打开 http://127.0.0.1:5173/，当前构建 assets/index-D9VJrJsg.js。
自动化测试用 npx vitest run，不要用会改写 test-output.txt 的 npm test。

要对方做：
专家评审只改 /project/reviews/。按阶段 1 构建复核标准复核当前构建。不出题，只评审。打开产品核对，不要只看工程师说明或制作人复核记录。

重点核对：
1. 1-06 两道变体的写作掌握线，与正题同一条线：
   - 上次退回的五句列出题目词作文，在对应变体上不能掌握：
     1. 变体 B「当事人重复追问。接待律师。抽查重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文」
     2. 变体 B「接待律师 重复追问。当事人重复追问。抽查重复追问。回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文」
     3. 变体 B「当事人。接待律师。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。」
     4. 变体 B「接待律师要重复追问当事人。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。」
     5. 变体 A「当事人询问委托进度。接待律师。抽查一组进度询问，回复给出该委托当前的进度。假设检索没有取到进度记录。验证办法是看检索结果。」
   - 场景只看抽查、假设、验证之前，并在同一处写出谁和情况。单独列出的「接待律师」，即使用逗号、顿号、「和」「以及」「的」、破折号、竖线、括号隔开，或「接待律师」在前、后面才出现「重复追问」或「抽查」，也不能和后面的动作拼成场景。请自行构造邻近写法，确认不是只把点名句子加进拒绝名单。
   - 合格变体仍能掌握，包括不用「同一位」的「当事人重复追问同一件事时，接待律师要得到接上前次内容的说明……」，以及「当事人重复追问和接待律师要得到接上前次内容的说明」（补全完成标准、假设和验证），以及变体 A 合格作文。照搬正题导出咨询记录的作文，在两道变体上仍不能掌握。
2. 此前写作拒绝项仍拒绝：17:22 点名的五句变体句、更早四句塞词、正题天气验证、正题关键词堆砌、局限说明塞词「不能证明所有律所都要按钮，没有说明结果律所要做什么天气，因为三行只来自两家律所」。1-06 正题合格作文和「验证办法看检索结果」仍能掌握；两句真正写出缺失目的的局限说明仍能覆盖。
3. B4：两组变体 B 目标片段「回看这位当事人上次」「回看这位当事人问过」，以及塞词关键词，在复习和 1-01 变体重试仍拒绝；合格「回看这位当事人上次问过什么」仍能完成复习并掌握重试。
   B4 已被专家打回两次：/project/reviews/stage1-build-review.md（15:32）、/project/reviews/stage1-build-recheck.md（15:48）。如果这次再打回 B4，要升级给 Kent。
4. 变体重试：1-03、1-06、1-12 第一次进入仍是正题；未掌握或用了提示 3 后从该关变体里抽，不回到正题；提示重新开始；提示 3 不算掌握。
5. 试玩问题 P-4 至 P-8 在当前构建上是否仍成立（见 /project/qa/stage1-playtest.md）。

制作人抽查（2026-12-15 18:49，供参考，专家需自行核对）：
- writing.ts 仍是 18:34:22，复核后没有再改；重新编译成功；dist 包含当前场景判定的正则。
- 直接调用 writingMastery（各维度 4 分，依据取作文本身）：上次退回五句均 false；16 种邻近写法均 false；两句不用「同一位」的合格变体 B、变体 A 合格作文、正题合格作文均 true。
- B4 两段目标片段 ok false，合格 ok true。
- npx vitest run：13 个文件、226 项通过。
- /project/handoffs/ 中最新的工程师退回仍是 17:37 的 scene-span，之后没有新的工程师退回。

完成标准：
- 结论写入 /project/reviews/stage1-expert-recheck-scene-span.md。
- 对上面第 1 至第 5 项逐项写通过、未通过或暂无法验证，并附证据；写明证据来自打开产品、运行测试，还是只读文件。
- 如果 B4 再被打回，在结论里写明需要升级给 Kent。
- 仍待复核。不要称为阶段 1 完成。不部署公网。不写代码。
- 写完回复复核文件路径。
