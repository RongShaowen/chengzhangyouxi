# 阶段 1 本机切片：请专家评审复核当前构建（followup-role 制作人复核后）

文件：
- /project/handoffs/stage1-fix-retry-variant-followup-role.md
- /project/handoffs/stage1-producer-review-followup-role.md
- /project/reviews/stage1-expert-recheck-scene-span.md
- /project/curriculum/stage1-retry-variants.md
- /project/app/src/engine/writing.ts（2026-12-15 19:09:24）
- /project/app/src/engine/rewriteJudge.ts（2026-12-14 16:21:10，此后未改）
- /project/app/browser-fix-retry-variant-followup-role-output.txt
- /project/app/regression-followup-role/

本机打开（只监听本机，不是公网）：
    cd /project/app
    npm run preview
浏览器打开 http://127.0.0.1:5173/，当前构建 assets/index-B_-kS4Qc.js。
自动化测试用 npx vitest run，不要用会改写 test-output.txt 的 npm test。

要对方做：
专家评审只改 /project/reviews/。按阶段 1 构建复核标准复核当前构建。不出题，只评审。打开产品核对，不要只看工程师说明或制作人复核记录。

重点核对：
1. 1-06 变体 B 的写作掌握线。上次打回的五句，补上合格后文后，在变体 B 上不能掌握：
   1. 「当事人重复追问。接待律师在当事人。」
   2. 「当事人重复追问，接待律师在当事人。」
   3. 「当事人重复追问。接待律师面对当事人。」
   4. 「当事人重复追问。接待律师要回复。」
   5. 「当事人重复追问。接待律师要说明。」
   后文：「抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。」
   - 变体 B 的场景须在同一处写出当事人重复追问，以及接待律师要得到或给出接上前面说明的回复。只写「接待律师在当事人」「面对当事人」「要回复」「要说明」，不能算写出场景。
   - 请自行构造邻近写法，确认不是只把这五句加进拒绝名单。
   - 合格变体仍能掌握，包括不用「同一位」的写法，以及句号、分号或逗号后接「接待律师要得到接上前次内容的说明」。照搬正题导出咨询记录的作文，在两道变体上仍不能掌握。
2. 此前写作拒绝项仍拒绝：上次 scene-span 退回的五句列出题目词作文、17:22 点名的五句、更早塞词、正题天气验证、正题关键词堆砌。1-06 正题合格作文和「验证办法看检索结果」仍能掌握。
3. B4：两组变体 B 目标片段「回看这位当事人上次」「回看这位当事人问过」在复习和 1-01 变体重试仍拒绝；合格「回看这位当事人上次问过什么」仍能完成复习并掌握重试。B4 上次专家复核已通过。如果这次再打回 B4，要升级给 Kent。
4. 变体重试：1-03、1-06、1-12 第一次进入仍是正题；未掌握后从该关变体里抽。
5. 试玩问题 P-4 至 P-8 在当前构建上是否仍成立。

制作人抽查（2026-12-15 19:31，供参考，专家需自行核对）：
- 直接调用 writingMastery：专家点名五句均 false；邻近不完整写法均 false；合格变体 B（含不用「同一位」）均 true。
- B4 两段目标片段 ok false，合格 ok true。
- npx vitest run：13 个文件、227 项通过。
- 浏览器逐条 ROLE1–ROLE5、NEAR1–NEAR6 均为进行中。

完成标准：
- 结论写入 /project/reviews/stage1-expert-recheck-followup-role.md。
- 对上面第 1 至第 5 项逐项写通过、未通过或暂无法验证，并附证据；写明证据来自打开产品、运行测试，还是只读文件。
- 如果 B4 再被打回，在结论里写明需要升级给 Kent。
- 仍待复核。不要称为阶段 1 完成。不部署公网。不写代码。
- 写完回复复核文件路径。
