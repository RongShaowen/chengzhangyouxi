# 制作人复核：stage1-fix-retry-variant-scene-span

时间：2026-12-15 18:50（Asia/Shanghai）
结论：不退回。可以进入专家复核。本次未安排专家复核或再试玩。不要称为阶段 1 完成。未部署公网。

## 关键文件修改时间（Asia/Shanghai）

| 路径 | 时间 |
| --- | --- |
| /project/handoffs/stage1-fix-retry-variant-scene-span.md | 2026-12-15 17:37:32 |
| /project/app/src/engine/writing.ts | 2026-12-15 18:34:22（晚于退回） |
| /project/app/tests/retry-variants.test.ts | 2026-12-15 18:34:44 |
| /project/app/src/engine/rewriteJudge.ts | 2026-12-14 16:21:10（未改） |
| /project/app/dist/assets/index-D9VJrJsg.js | 2026-12-15 18:34:52 |
| /project/app/browser-fix-retry-variant-scene-span-output.txt | 2026-12-15 18:37:17 |
| /project/app/STAGE1-NOTES.md | 2026-12-15 18:44:43 |

writing.ts 在 scene-span 退回之后有更新，交付对得上最新退回。

## 判定方法

- `npx esbuild src/engine/writing.ts --bundle --format=esm`，调用 `essayCoversRequirement` + `writingMastery`（分数 4、依据取作文本身）。
- `rewriteJudge.ts` 同样 bundle 后测 B4。
- `npx vitest run`（未跑会改写 test-output.txt 的 npm test）。
- 浏览器以逐条 `*_MASTERED` 为准；GOT 行对拒绝用例取反，不把 GOT…PASS true 读成掌握。

## 点名第 1–5 句（应不能掌握）

| 探针 | topic | mastered | reasons |
| --- | --- | --- | --- |
| B1 当事人重复追问。接待律师。… | followup | false | 作文没有写出谁和场景 |
| B2 接待律师 重复追问。当事人重复追问。… | followup | false | 作文没有写出谁和场景 |
| B3 当事人。接待律师。抽查一组重复追问… | followup | false | 作文没有写出谁和场景 |
| B4 接待律师要重复追问当事人。… | followup | false | 作文没有写出谁和场景 |
| A5 当事人询问委托进度。接待律师。… | progress | false | 作文没有写出谁和场景 |

## conj / 符号 / 邻近写法（应不能掌握；非拒绝名单）

脚本中 a-conj / b-conj 对应句：
- B：`["当事人重复追问","接待律师","要得到说明"].join("和"|"以及"|"的")` + 合格后半
- A：`["当事人询问委托进度","接待律师","要用助手查出进度"].join(...) ` + 合格后半
- 另有 — / ｜ / （、逗号、顿号、空格、律师提前等邻近构造

以上全部 mastered false，reasons 均为「作文没有写出谁和场景」。截图 b-conj1、a-conj1 停在进行中，反馈为没有写出谁和场景。

## 仍应掌握

| 探针 | mastered |
| --- | --- |
| 当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。… | true |
| 当事人重复追问和接待律师要得到接上前次内容的说明。…（B_COORD） | true |
| 接待律师面对同一位当事人重复追问…（脚本 followupGood） | true |
| 变体 A 合格 progressGood | true |
| 正题「接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。」 | true |
| 正题「接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。」 | true |
| 「验证办法看检索结果」正题合格写法 | true |

## 此前应继续拒绝

| 类 | 结果 |
| --- | --- |
| 17:22 点名五句 | 均 false（场景和/或完成标准） |
| 更早四句塞词 | 均 false |
| 正题天气验证 | false（验证办法） |
| 正题关键词堆砌 | false |
| 局限「…要做什么天气…」 | 不覆盖 |
| 局限短句/全句合格两句 | 覆盖 |
| B4「回看这位当事人上次」「回看这位当事人问过」 | ok false |
| B4 合格「回看这位当事人上次问过什么」 | ok true |
| B4 塞词关键词（手机啊啊啊啊啊 等） | ok false |

## vitest

`npx vitest run`：Test Files 13 passed；Tests 226 passed。

## 变体重试

读 `browser-fix-retry-variant-scene-span-output.txt`：`106_FIRST_ENTRY MAIN`，随后 `106_VARIANT` 进入变体；未部署。

## 是否退回

否。

## 是否可以进入专家复核

可以。写作判定与 B4 均站得住，制作人加压邻近写法未见新的同类漏洞。本次按任务要求未安排专家复核或再试玩。

## 建议发给工程师的消息

无需退回。若需告知工程师，可只报：复核记录 /project/handoffs/stage1-producer-review-scene-span.md；不退回；仍待复核；未安排专家复核。
