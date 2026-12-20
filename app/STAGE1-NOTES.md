# 阶段 1 实现说明（工程师）

状态：本机可玩切片已实现并做过下列验证。仍待试玩测试与专家评审。**不要称为阶段 1 完成。**

## 本地打开（不是公网）

    cd /project/app
    npm install
    npm run build
    npm run preview

或：`npm run dev`

地址：http://127.0.0.1:5173/（只监听 127.0.0.1）

## 本次修复（相对上一轮）

1. 量表默认显示 4 时，若用户未改输入框，判定按显示的 4 计（`displayedRubricScore`）；渲染时也会把默认 4 写入 draft。
2. 自动保存：`saveProgress`/`loadProgress` 可换内存 backend；测试覆盖草稿写入后再读取。
3. 浏览器内用本地 Pyodide 跑过 1-12：参考解通过，典型错解 1 被拒绝。

## 已实际验证

- `npx vitest run`：见 `/project/app/test-output.txt`（含自动保存、默认分、SQL/Python 判题等）
- `npx vite build`：成功
- 浏览器 1-03：参考查询 + 合格说明 + 未改默认分 → 掌握（`screenshot-103.png`）
- 浏览器 1-03：只交查询不交说明 → 不能掌握（`screenshot-103-query-only.png`）
- 浏览器 1-12：Pyodide 从 `http://127.0.0.1:5173/pyodide/` 加载；参考解通过（`screenshot-112-ref.png`）；错解拒绝（`screenshot-112-wrong.png`）
- 开局截图：`screenshot-desktop.png`、`screenshot-mobile-375.png`、`screenshot-after-first-decision.png`

## 仍未验证

- 正式试玩测试与专家评审
- WCAG 2.2 AA 自动化扫描
- LCP / INP / CLS 实测
- 断网离线完整走通

## 补充核对（工程师，2026-12-14 15:30 前后，北京时间）

- 浏览器：在 1-01 改写框填入未提交草稿后刷新，四个字段仍在。
- 浏览器：掌握 1-01 后可进入复习回合，抽到变体「手机上看历史回复」，提交四项后给出复习反馈。
- 复习判定原先只检查四项非空。浏览器里把正题「导出咨询记录」的改写填进变体「手机上看历史回复」，仍被判通过。已改为：复用导出情境、或没有对上当前变体的改写，不能通过。修正后浏览器核对：上述照搬被拒绝；变体 A、变体 B 的合格改写通过。
- 自动保存的单元测试走的是内存 backend，不是 IndexedDB；浏览器刷新核对补上了这一点。
- 1-01 若这一次用了提示 3，关卡本来就不记掌握，但界面仍把这次标成成功。已改为这次不显示为成功。

## B1–B4 修改与核对（工程师，2026-12-14 15:40 前后，北京时间）

这不是阶段 1 完成。仍待复核。

本地打开（不是公网）：

    cd /project/app
    npm install
    npm run dev
    http://127.0.0.1:5173/

### 改了什么

- B1：1-01 改写改用 src/engine/rewriteJudge.ts。要求写出谁、在什么情况下、要完成什么、怎样算完成，完成标准要可检查，并且对上正题「导出咨询记录」。不接受四个字段填 aa，不接受把「加个导出按钮」写成需求，不接受只写「优化体验」。不合格时不记掌握，不打开 1-03，复习回合也不因此可进入。
- B2：1-01 正题未掌握后出现「开始变体重试」。重试从变体 A「一键整理案件材料」和变体 B「手机上看历史回复」里抽，优先抽没用过的；两道都用过时抽更久没用的。正题不再当重试题。变体用和正题同一条改写判定，并对上当前变体。变体尝试的提示状态重新开始，正题上用过的提示 3 不会带过来。变体上不用提示 3 且合格时记为 1-01 掌握。若变体上又用了提示 3，这一次仍不掌握，换另一道变体继续。重试不要求先掌握 1-01；复习回合仍只在掌握后进入。
- B2 显示修正：变体掌握后页面曾清空变体作答并可能换到另一道变体，已改为保留这次变体和作答。
- B3：src/engine/writing.ts 去掉“只查前 12 个字”的放行。依据去掉首尾引号和空白后，整段必须出现在对应作文或说明里。1-06 和 1-03 的局限说明共用这套检查。整段原文摘录仍算依据；「见正文」仍不算。
- B4：复习回合判定改为复用 judgeRewrite，按当前复习变体判定。要求写出四项并对上当前变体。关键词堆砌、照搬正题「导出咨询记录」都不能完成。

### 已实际验证

- npm test：11 个文件、37 项通过。npm run build（含 tsc）成功。输出在 /project/app/test-output.txt，后面附了浏览器核对输出。
- 自动化覆盖：1-01 四个字段 aa 不通过；依据只有前缀在文中、后半句不在文中时不算依据，并阻止 1-06 掌握；复习变体 B 填 aa、手机、历史、xx 不完成；新的变体尝试提示状态清空；未用变体优先抽取。原有项仍通过：SQL/Python 参考解通过、典型错解拒绝、照搬正题到复习变体被拒绝。
- 浏览器 B1：1-01 四个字段填 aa → 未掌握，1-03 和复习回合不可进入，侧栏为「进行中」（screenshot-b1-aa.png）。填入界面占位示例的写法 → 掌握，1-03 打开。
- 浏览器 B2：正题用了提示 3 后，合格作答不掌握，显示不算掌握的说明，1-03 仍锁，出现变体重试入口（screenshot-b2-hint3.png）。进入变体后填 aa 不掌握（screenshot-b2-variant.png）。在变体上不用提示 3 的合格作答 → 1-01 已掌握，1-03 和复习回合打开，刷新后仍是已掌握（screenshot-b2-variant-mastered.png）。两次运行分别抽到变体 A 和变体 B。
- 浏览器 B3：1-03 和 1-06 用“前缀在文中、后半句不在文中”的依据 → 不掌握（screenshot-b3-103-prefix.png、screenshot-b3-106-prefix.png）；1-06 未掌握时 1-12 不可进入。换成整段原文依据 → 两关都掌握。
- 浏览器：1-03 只交查询、不交局限说明 → 不掌握。
- 浏览器 B4：复习变体 B 填 aa、手机、历史、xx → 不完成（screenshot-b4-review-b-stuff.png）；在导出情境上加手机、历史关键词 → 不完成；照搬正题 → 不完成；合格的变体 B 改写 → 完成（screenshot-b4-review-b-good.png）。复习变体 A 的关键词堆砌也不完成（screenshot-b4-review-stuff.png）。浏览器控制台无报错。

### 1-03、1-06、1-12 用了提示 3 之后

代码上不能再掌握。这三关提交时按本关 lp.hints.usedHint3 判定，提示 3 一旦打开，这个标记会保留在本关，之后合格作答仍判为不掌握。这三关没有重试变体。课程里这三关只有变体方向，没有完整变体题，本次没有编写。这一点是读代码得出的，没有在浏览器里逐关走提示 3。

### 本次仍未验证

- 正式试玩测试与专家复核
- WCAG 2.2 AA、LCP / INP / CLS
- 断网后完整走通
- 本轮 B1–B4 没有在 375px 宽度下重走
- 1-03、1-06、1-12 用了提示 3 之后的浏览器实测

## B4 再改（工程师，2026-12-14，北京时间）

这不是阶段 1 完成。仍待复核。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

- 复习和 1-01 变体重试共用 rewriteJudge。加长关键词「接待律师律师 / 手机啊啊啊啊啊 / 历史啊啊啊啊啊 / 打开历史啊啊啊」不能完成复习，也不能把 1-01 记为掌握。
- 变体上，「在什么情况下」要写出场景，「要完成什么」要写出要完成的事。重复语气字不算写出这一项。
- 变体掌握后，上方说明改为「1-01 已掌握。」，不再写「1-01 还没有掌握。」
- 单元测试 11 个文件、41 项通过。输出 /project/app/test-output.txt。
- 浏览器：复习加长关键词不完成；合格变体 A、B 仍完成。重试变体 B 加长关键词不掌握，1-03 仍未解锁；合格变体 B 后掌握，上方不再写还没有掌握。1-01 四个字段 aa 仍不掌握。
- 本地打开：cd /project/app && npm install && npm run dev ，地址 http://127.0.0.1:5173/ 。

## B4 再改：关键词后接「的时候」「时」「一下」（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按制作人交接，这次先不交专家复核。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

判定仍看变体的「在什么情况下」「要完成什么」「怎样算完成」是否写出了这一项。去掉当前变体的关键词、角色词、时间词和「一下」一类轻词之后，如果几乎没有剩下的内容，就还是只放了关键词。不是只增加几个要拒绝的字。

下面这些作答，复习不完成，1-01 变体重试不掌握：
- 变体 B：「接待律师律师」「手机历史的时候」「历史回复看一下」「打开历史回复一下」
- 变体 B：「接待律师」「手机手机时历史」「历史历史看回复」「打开打开历史回复」
- 变体 A：「接待律师」「案件材料的时候」「整理材料一下」「排好材料一下」
- 指定的那组：「接待律师律师」「手机啊啊啊啊啊」「历史啊啊啊啊啊」「打开历史啊啊啊」继续拒绝

合格的变体 A、变体 B 改写仍能完成复习。合格的变体 A、变体 B 重试仍能掌握。掌握后上方说明仍是「1-01 已掌握。」1-01 四个字段填 aa 仍不掌握。

单元测试 11 个文件、49 项通过。输出 /project/app/test-output.txt。

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。当前预览提供的是这次重新构建的包。

## 试玩问题 P-2 至 P-8（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核和再试玩。B4 那份交接此前已改完。P-1 没有按原样再改，1-01 四个框都写「测试测试」仍然不能掌握。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

- P-2：1-03 局限说明写「今天天气不错」，两个依据也写这句，不能掌握。合格局限说明仍能掌握。
- P-3：1-06 作文「随便写一句测试。」并把这句摘进依据，不能掌握。合格作文加整段原文依据仍能掌握。
- P-4：失败反馈改用中文维度名，不再写 audience、done、hypothesis、no_fact。
- P-5：1-03 用了提示 3 后，反馈写明因为用了提示 3 所以不算掌握，不再显示成功句。已经掌握的 1-03 不会被后来一次提示 3 提交改回未掌握。这一次不算掌握时，信任不增加。
- P-6：375px 下 1-03 事件表日期完整可见，例如 2026-03-02。电脑宽度下日期仍完整。
- P-7：诊断 D0-S1、D0-S2、D0-P2 的错解反馈写出错在哪、为什么、下次怎么做。D0-S1 和 D0-S2 说明有未显示的行。
- P-8：诊断题没做完就离开时，左侧写「已离开」，回到 1-01 后写「诊断测验已离开，进度已保存。题目还没有做完。」

单元测试 12 个文件、57 项通过。输出 /project/app/test-output.txt。

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## B4 关键词后再接「测试」或「今天」（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按制作人交接，这次先不交专家复核。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

判定没有把「测试」「今天」加进拒绝名单，也没有把剩余字数门槛改成另一个固定数字。变体的「在什么情况下」「要完成什么」「怎样算完成」必须写出这一项本身：场景、要完成的事或可检查的完成标准。关键词后面再接无关的字，不能算写出了这一项。主线 1-01 的判定没有因此改动。

下面这些作答，复习不完成，1-01 变体重试不掌握：
- 变体 B：「接待律师」「手机历史的时候测试」「历史回复看一下测试」「打开历史回复一下测试」
- 变体 B：「接待律师」「手机历史的时候今天」「看历史回复今天」「打开历史回复今天」
- 变体 A：「接待律师」「案件材料的时候测试」「整理材料一下测试」「排好材料一下测试」
- 此前已拒绝的「的时候」「时」「一下」关键词作答继续拒绝。

合格的变体 A、变体 B 改写仍能完成复习。合格的变体 A、变体 B 重试仍能掌握。掌握后上方说明仍是「1-01 已掌握。」1-01 四个字段填 aa 仍不掌握。

单元测试 12 个文件、61 项通过。输出 /project/app/test-output.txt。
浏览器核对输出 /project/app/browser-b4-leftover-output.txt。
截图：
- /project/app/screenshot-b4-leftover-review-b-test.png
- /project/app/screenshot-b4-leftover-review-b-today.png
- /project/app/screenshot-b4-leftover-review-a-test.png
- /project/app/screenshot-b4-leftover-retry-b-test.png
- /project/app/screenshot-b4-leftover-retry-b-today.png
- /project/app/screenshot-b4-leftover-retry-a-test.png
- /project/app/screenshot-b4-leftover-retry-b-good.png
- /project/app/screenshot-b4-leftover-retry-a-good.png

试玩问题 P-2 至 P-8 在这次改 B4 之后重跑，结果仍成立：
- P-2：局限说明「今天天气不错」后 1-03 仍是进行中；合格局限说明后 1-03 已掌握。
- P-3：作文「随便写一句测试。」后 1-06 仍是进行中；合格作文后 1-06 已掌握。
- P-4：反馈没有 audience、done、hypothesis、no_fact。
- P-5：已掌握的 1-03 在提示 3 后再提交仍是已掌握，信任 62 到 62，反馈写明这一次用了提示 3 所以不算掌握，没有成功句。未掌握的 1-03 仍是进行中，信任 60 到 60。
- P-6：375px 下日期 2026-03-02 完整在表内；电脑宽度下日期完整。
- P-7：D0-S1、D0-S2、D0-P2 错解反馈写出错在哪、为什么、下次怎么做；D0-S1 和 D0-S2 提到未显示的行。
- P-8：左侧「D0 诊断测验 诊断 · 已离开」，并写「诊断测验已离开，进度已保存。」

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## B4 leftover 与写作关键词作答（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-b4-and-writing-keywords.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

B4 leftover 在这份新交接写出时还没改完。之后已按 /project/handoffs/stage1-fix-b4-leftover.md 改过。当前 /project/app/src/engine/rewriteJudge.ts 会拒绝下面三组。这次又在浏览器里重跑了一遍，结果不变：
- 变体 B：「接待律师」「手机历史的时候测试」「历史回复看一下测试」「打开历史回复一下测试」：复习不完成，重试不掌握。
- 变体 B：「接待律师」「手机历史的时候今天」「看历史回复今天」「打开历史回复今天」：复习不完成，重试不掌握。
- 变体 A：「接待律师」「案件材料的时候测试」「整理材料一下测试」「排好材料一下测试」：复习不完成，重试不掌握。
合格变体 A、B 仍能完成复习和掌握重试。掌握后说明仍是「1-01 已掌握。」1-01 四个字段填 aa 仍不掌握。

写作：
- 1-03 局限说明「不能证明今天天气不错，这一周」，两个依据都摘这句，不能掌握。没有只把「今天天气不错」加进拒绝名单。说明必须对着这个导出结果，并说出它为什么不能证明所有律所都要按钮。
- 「今天天气不错」继续不能掌握。
- 合格局限说明仍能掌握。
- 1-06 作文「接待律师时完成标准假设验证」，四个依据都摘这句，不能掌握。只把要求里的词排在一起，不算写出谁和场景、可检查的完成标准、假设和验证办法。
- 「随便写一句测试。」继续不能掌握。
- 合格作文仍能掌握。
- P-4 至 P-8 重跑后仍成立。

单元测试 12 个文件、63 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-b4-leftover-output.txt
- /project/app/browser-writing-keywords-output.txt
截图：
- /project/app/screenshot-writing-lim-keywords.png
- /project/app/screenshot-writing-lim-good.png
- /project/app/screenshot-writing-essay-keywords.png
- /project/app/screenshot-writing-essay-good.png
- /project/app/screenshot-b4-leftover-review-b-test.png
- /project/app/screenshot-b4-leftover-review-b-today.png
- /project/app/screenshot-b4-leftover-review-a-test.png
- /project/app/screenshot-b4-leftover-retry-b-test.png
- /project/app/screenshot-b4-leftover-retry-b-today.png
- /project/app/screenshot-b4-leftover-retry-a-test.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 检查用词接到关键词后仍通过（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-required-words.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

变体字段不再因为出现「外面」「问过」「抽查」「按名称」就算写出了这一项。场景要写出在外面接待或不在办公室这类情况。要完成的事要写出回看谁问过什么，或按名称排好。完成标准要写出能打开此前的回复，或抽查时材料按约定排好。没有把这些检查用词加进拒绝名单。

下面两组，复习不完成，1-01 变体重试不掌握：
- 变体 B：「接待律师」「手机历史的时候外面」「历史回复看一下问过」「打开历史回复一下抽查」
- 变体 A：「接待律师」「案件材料的时候当事人交来」「整理材料一下按名称」「排好材料一下抽查」

关键词后再接「测试」或「今天」的作答继续拒绝。合格变体 A、B 仍能完成复习和掌握重试。掌握后说明仍是「1-01 已掌握。」1-01 四个字段填 aa 仍不掌握。

写作两组在这份交接写出时，制作人看到的 writing.ts 仍是 15:56:32。之后已按 /project/handoffs/stage1-fix-b4-and-writing-keywords.md 改过，当前文件时间是 16:02:51。这次浏览器重跑：
- 局限说明「不能证明今天天气不错，这一周」不能掌握 1-03。「今天天气不错」继续不能掌握。合格局限说明仍能掌握。
- 作文「接待律师时完成标准假设验证」不能掌握 1-06。「随便写一句测试。」继续不能掌握。合格作文仍能掌握。
- P-4 至 P-8 重跑后仍成立。

单元测试 12 个文件、66 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-b4-required-words-output.txt
- /project/app/browser-writing-keywords-output.txt
截图：
- /project/app/screenshot-b4-required-review-b-test.png
- /project/app/screenshot-b4-required-review-a-test.png
- /project/app/screenshot-b4-required-retry-b-test.png
- /project/app/screenshot-b4-required-retry-a-test.png
- /project/app/screenshot-b4-required-retry-b-good.png
- /project/app/screenshot-b4-required-retry-a-good.png
- /project/app/screenshot-writing-lim-keywords.png
- /project/app/screenshot-writing-essay-keywords.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 写作补上检查用词后仍能掌握（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-required-words-writing.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

B4 两组检查用词作答在上一轮已改。制作人写这份交接时看到的 rewriteJudge.ts 仍是 15:59:42。当前文件时间是 16:06:10。这次浏览器重跑，下面两组复习不完成，1-01 变体重试不掌握：
- 变体 B：「接待律师」「手机历史的时候外面」「历史回复看一下问过」「打开历史回复一下抽查」
- 变体 A：「接待律师」「案件材料的时候当事人交来」「整理材料一下按名称」「排好材料一下抽查」
合格变体仍能完成或掌握。掌握后说明仍是「1-01 已掌握。」

写作这次改了。出现「点击」「律所」「导出」「抽查」「查看」不等于写出了说明或需求。
- 局限说明要否定的是「所有律所都要按钮」或这个结果，并且要说出这个结果只说明什么、只来自哪些律所。
- 作文要写出谁要把什么做完，抽查时看到什么，假设说的是这件事，以及怎样去核对。

下面三组不能掌握：
- 1-03「不能证明今天天气不错，这一周点击」
- 1-03「不能证明今天天气不错，这一周律所」
- 1-06「接待律师导出抽查假设天气不错今天验证查看请求内容」

「不能证明今天天气不错，这一周」「今天天气不错」和「随便写一句测试。」继续不能掌握。合格局限说明和合格作文仍能掌握。P-4 至 P-8 重跑后仍成立。

单元测试 12 个文件、69 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-b4-required-words-output.txt
- /project/app/browser-writing-check-words-output.txt
截图：
- /project/app/screenshot-b4-required-review-b-test.png
- /project/app/screenshot-b4-required-review-a-test.png
- /project/app/screenshot-b4-required-retry-b-test.png
- /project/app/screenshot-b4-required-retry-a-test.png
- /project/app/screenshot-writing-check-lim-keywords.png
- /project/app/screenshot-writing-check-lim-firm.png
- /project/app/screenshot-writing-check-essay-keywords.png
- /project/app/screenshot-writing-check-lim-good.png
- /project/app/screenshot-writing-check-essay-good.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 检查短语贴进关键词后仍通过（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-phrase-stuffing.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

字段里出现检查短语，不等于写出了这一项。没有把「在外面接待」「问过什么」「能打开此前回复」「当事人交来材料」「按名称排好」加进拒绝名单。

- 变体 B 的场景如果仍用「手机」「历史」加上「的时候」来框住，后面再贴场景短语，不算写出场景。
- 变体 B 的目标要写出是哪一位当事人。
- 变体 B 的完成标准要写出在手机上、针对该当事人。
- 开头只有「的时候」或「一下」的字段，不算写出这一项。
- 变体 A 的目标要写出排的是材料。
- 变体 A 的完成标准要写出抽查的是材料、约定或这类请求。

下面两组，复习不完成，1-01 变体重试不掌握：
- 变体 B：「接待律师」「手机历史的时候在外面接待」「历史回复看一下问过什么」「能打开此前回复」
- 变体 A：「接待律师」「的时候当事人交来材料」「一下按名称排好」「抽查按名称排好」

此前拒绝的检查用词作答，以及关键词后再接「测试」或「今天」的作答，继续拒绝。合格变体仍能完成或掌握。掌握后说明仍是「1-01 已掌握。」1-01 四个字段填 aa 仍不掌握。

写作三组在上一轮已改。制作人写这份交接时看到的 writing.ts 仍是 16:02:51。当前文件时间是 16:08:27。这次浏览器重跑：
- 「不能证明今天天气不错，这一周点击」不能掌握 1-03。
- 「不能证明今天天气不错，这一周律所」不能掌握 1-03。
- 「接待律师导出抽查假设天气不错今天验证查看请求内容」不能掌握 1-06。
合格局限说明和合格作文仍能掌握。P-4 至 P-8 重跑后仍成立。

单元测试 12 个文件、72 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-b4-phrase-output.txt
- /project/app/browser-writing-check-words-output.txt
截图：
- /project/app/screenshot-b4-phrase-review-b-test.png
- /project/app/screenshot-b4-phrase-review-a-test.png
- /project/app/screenshot-b4-phrase-retry-b-test.png
- /project/app/screenshot-b4-phrase-retry-a-test.png
- /project/app/screenshot-writing-check-lim-keywords.png
- /project/app/screenshot-writing-check-lim-firm.png
- /project/app/screenshot-writing-check-essay-keywords.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 写作贴上检查短语后仍能掌握（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-writing-phrase-stuffing.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

出现检查短语，不等于写出了这一项。没有把「只是点击」「只说明律所」「部分律所」「要把导出」「抽查内容是」「假设导出」「验证查看导出」加进拒绝名单。

局限说明要说明这个结果为什么不能证明所有律所都要按钮。只用「只是点击」「只说明律所」或单独的「部分律所」，不算说明这个限制。「不能证明」后面如果只写导出，没有写按钮或所有律所，不算回答这道题。

作文要写出谁要把什么做完、抽查时看到什么、假设说的是什么、以及怎样核对。只有「要把导出」、后面没有内容的「抽查内容是」、只有「导出」的假设、只有「查看导出」的验证，都不算写出这一项。

下面五组不能掌握：
- 1-03「不能证明所有律所都要按钮，今天天气不错，只是点击」
- 1-03「不能证明按钮，今天天气不错，只说明律所」
- 1-03「不能证明导出，随便写一句，部分律所」
- 1-06「接待律师要把导出。抽查内容是。假设导出。验证查看导出」
- 1-06「接待律师要把导出今天天气不错。抽查内容是今天天气不错。假设导出天气。验证查看导出天气」

此前已拒绝的写作作答继续不能掌握，包括「不能证明今天天气不错，这一周点击」「不能证明今天天气不错，这一周律所」「接待律师导出抽查假设天气不错今天验证查看请求内容」「今天天气不错」「随便写一句测试。」。合格局限说明和合格作文仍能掌握。

B4 两组检查短语作答在上一轮已改。制作人写这份交接时看到的 rewriteJudge.ts 仍是 16:06:10。当前文件时间是 16:10:28。这次浏览器重跑：
- 变体 B：「接待律师」「手机历史的时候在外面接待」「历史回复看一下问过什么」「能打开此前回复」
- 变体 A：「接待律师」「的时候当事人交来材料」「一下按名称排好」「抽查按名称排好」
两组复习不完成，1-01 变体重试不掌握。合格变体仍能完成或掌握。掌握后说明仍是「1-01 已掌握。」

P-4 至 P-8 重跑后仍成立。提示 3 不显示成功，已掌握的记录保留，信任不增加。

单元测试 12 个文件、77 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-writing-phrase-output.txt
- /project/app/browser-b4-phrase-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt
截图：
- /project/app/screenshot-writing-phrase-lim1.png
- /project/app/screenshot-writing-phrase-lim2.png
- /project/app/screenshot-writing-phrase-lim3.png
- /project/app/screenshot-writing-phrase-essay1.png
- /project/app/screenshot-writing-phrase-essay2.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 关键词作答仍通过，且一份合格变体 B 被拒（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-stuffing-and-good-b.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

没有把新出现的短语加进拒绝名单。变体 B 的完成标准不再要求必须出现「手机」或「当事人」。

- 变体 B 的场景要写出在外面接待，并且对照办公室电脑，或写出在外面用手机时。只写「在外面接待情况下」不算写出场景。
- 变体 B 的目标要写出回看或查看这位当事人上次问过什么或历史回复。
- 变体 B 的完成标准要写出能打开此前的回复或历史回复，并且是抽查时能打开，或在手机上能打开该当事人此前的回复。「抽查时能打开此前的历史回复」算写出完成标准。
- 变体 A 的场景如果以「时」开头，或除了当事人交来材料之外还夹着别的内容，不算写出场景。
- 变体 A 的目标要写出把材料排好，或整理成顺序。
- 变体 A 的完成标准要写出抽查时材料排好。

下面三组，复习不完成，1-01 变体重试不掌握：
- 变体 B：「接待律师」「在外面接待情况下」「这位当事人历史回复看一下」「手机上当事人能打开此前回复」
- 变体 A：「接待律师」「时当事人交来材料」「材料按名称排」「抽查约定排好材料」
- 变体 A：「接待律师」「今天天气不错当事人交来材料时」「材料按名称排好看一下」「抽查材料按名称」

此前合格的变体 B「接待律师」「接待律师在外面用手机时」「回看这位当事人上次问过什么」「抽查时能打开此前的历史回复」重新能完成复习，并能掌握重试。测试里的合格变体 B 和合格变体 A 仍能完成或掌握。掌握后说明仍是「1-01 已掌握。」

写作五组贴短语作答在上一轮已改。制作人写这份交接时看到的 writing.ts 仍是 16:08:27。当前文件时间是 16:12:18。这次浏览器重跑，五组都不能掌握。合格局限说明和合格作文仍能掌握。此前已拒绝的写作作答继续不能掌握。

P-4 至 P-8 重跑后仍成立。提示 3 不显示成功，已掌握的记录保留，未掌握的一次也不掌握，信任不增加。

单元测试 12 个文件、81 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-b4-keyword-goodb-output.txt
- /project/app/browser-writing-phrase-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt
截图：
- /project/app/screenshot-b4-keyword-review-b.png
- /project/app/screenshot-b4-keyword-review-a1.png
- /project/app/screenshot-b4-keyword-review-a2.png
- /project/app/screenshot-b4-keyword-retry-b.png
- /project/app/screenshot-b4-keyword-retry-a1.png
- /project/app/screenshot-b4-keyword-retry-a2.png
- /project/app/screenshot-b4-goodb-review.png
- /project/app/screenshot-b4-goodb-retry.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 写作新的检查短语仍能掌握，此前合格作文被拒（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-writing-and-b4-open.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

没有把新出现的短语加进拒绝名单。假设和验证办法不再要求必须出现「检索」或「失败」。

局限说明要说明这个结果为什么不能证明所有律所都要按钮。单独贴上「两家律所」「部分律所点击」或「只来自律所」，不算说明这个限制。要写出只是导出点击，或只来自两家、部分律所，或只有部分律所有点击。

作文的场景要写出谁要把咨询记录导出或交给别人。假设要写出一条判断，不能只写「检索」或「失败」。验证办法要写出核对什么，例如是否包含咨询记录，或查看检索结果。不要求假设必须是检索失败。

下面五组不能掌握：
- 1-03「不能证明所有律所都要按钮，今天天气不错，两家律所」
- 1-03「不能证明所有律所都要按钮，随便写一句，部分律所点击」
- 1-03「不能证明按钮，今天天气不错，只来自律所」
- 1-06「接待律师要把咨询记录。抽查咨询记录。假设检索。验证查看检索」
- 1-06「接待律师要把核对咨询记录今天天气不错。抽查内容是咨询记录。假设失败天气。验证查看失败」

此前合格的作文重新能掌握：
「接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。」

测试里的合格局限说明和合格作文仍能掌握。此前已拒绝的写作作答继续不能掌握。

B4 在上一轮已改。制作人写这份交接时看到的 rewriteJudge.ts 仍是 16:10:28。当前文件时间是 16:15:58。这次浏览器重跑：三组关键词变体作答，复习不完成，1-01 变体重试不掌握。此前合格的变体 B「接待律师在外面用手机时」「回看这位当事人上次问过什么」「抽查时能打开此前的历史回复」能完成复习并掌握重试。测试里的合格变体 B 和合格变体 A 仍能完成或掌握。掌握后说明仍是「1-01 已掌握。」

P-4 至 P-8 重跑后仍成立。

单元测试 12 个文件、87 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-writing-open-output.txt
- /project/app/browser-b4-keyword-goodb-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt
截图：
- /project/app/screenshot-writing-open-lim1.png
- /project/app/screenshot-writing-open-lim2.png
- /project/app/screenshot-writing-open-lim3.png
- /project/app/screenshot-writing-open-essay1.png
- /project/app/screenshot-writing-open-essay2.png
- /project/app/screenshot-writing-open-essay-prev-good.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 变体 B 的目标只写片段仍能通过（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-goal-fragments.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

没有把「上次」「问过」加进拒绝名单。目标里出现这些词，不等于写出了要完成的事。

变体 B 的目标要写出回看的内容：上次问过什么，或要回看的历史回复。只写到「回看这位当事人上次」或「回看这位当事人问过」，不算写出要完成的事。

下面两组，复习不完成，1-01 变体重试不掌握：
- 变体 B：「接待律师」「在外面用手机时」「回看这位当事人上次」「抽查时能打开历史回复」
- 变体 B：「接待律师」「在外面接待用手机时」「回看这位当事人问过」「抽查时能打开此前的历史回复」

此前合格的变体 B「接待律师在外面用手机时」「回看这位当事人上次问过什么」「抽查时能打开此前的历史回复」继续能完成复习并掌握重试。测试里的合格变体 B 和合格变体 A 仍能完成或掌握。此前已拒绝的关键词变体作答继续拒绝。掌握后说明仍是「1-01 已掌握。」

写作在上一轮已改。制作人写这份交接时看到的 writing.ts 仍是 16:12:18。当前文件时间是 16:19:15。这次浏览器重跑：
- 三组局限说明贴短语不能掌握 1-03。
- 两组作文贴短语不能掌握 1-06。
- 此前合格的作文「假设是当事人需要这些记录」能掌握 1-06。
合格局限说明和测试里的合格作文仍能掌握。

P-4 至 P-8 重跑后仍成立。

单元测试 12 个文件、89 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-b4-goal-fragments-output.txt
- /project/app/browser-writing-open-output.txt
- /project/app/browser-b4-keyword-goodb-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt
截图：
- /project/app/screenshot-b4-goal-frag1-review.png
- /project/app/screenshot-b4-goal-frag2-review.png
- /project/app/screenshot-b4-goal-frag1-retry.png
- /project/app/screenshot-b4-goal-frag2-retry.png
- /project/app/screenshot-b4-goal-goodb-review.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 贴上新的限制短语后仍能掌握（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-writing-new-phrases.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

没有把「只来自两家律所」「只有两家律所」「只来自部分律所」「只有部分律所点击」加进拒绝名单。出现这些短语，不等于说明了这个结果为什么不能证明所有律所都要按钮。

局限说明要在同一分句里写出这个结果只说明了什么，或这些行只来自哪些律所。把限制短语贴在无关句子后面，不算说明。
- 1-03「不能证明所有律所都要按钮，今天天气不错，只来自两家律所」不能掌握。
- 1-03「不能证明所有律所都要按钮，随便写一句，只有两家律所」不能掌握。
- 1-03「不能证明按钮，今天天气不错，只来自部分律所」不能掌握。
- 1-03「不能证明所有律所都要按钮，今天天气不错，只有部分律所点击」不能掌握。

作文的假设要写出和记录、导出或检索有关的判断，不能只在「可能」「需要」后面接无关内容。验证办法要写出查看的对象和要核对的内容，不能只写「查看是否」或「查看包含」。没有要求假设或验证必须出现「检索」或「失败」。
- 1-06「接待律师要把导出咨询记录今天天气不错。抽查内容是咨询记录。假设可能天气。验证办法查看是否」不能掌握。
- 1-06「接待律师要把导出咨询记录。抽查咨询记录。假设需要天气不错。验证办法查看包含」不能掌握。

此前合格的作文「接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。」继续能掌握 1-06。合格局限说明和测试里的合格作文仍能掌握。

B4 没有再改。/project/app/src/engine/rewriteJudge.ts 仍是 16:21:10。这次重跑，两组目标片段在复习里不能完成，在 1-01 变体重试里不能掌握：
- 变体 B：「接待律师」「在外面用手机时」「回看这位当事人上次」「抽查时能打开历史回复」
- 变体 B：「接待律师」「在外面接待用手机时」「回看这位当事人问过」「抽查时能打开此前的历史回复」

此前合格的变体 B 继续能完成复习并掌握重试。测试里的合格变体 B 仍能掌握。掌握后说明仍是「1-01 已掌握。」

P-4 至 P-8 重跑后仍成立。提示 3 不显示成功。已经掌握的 1-03 保持已掌握。未掌握时用提示 3 仍是进行中。信任分不变。

单元测试 12 个文件、96 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-writing-new-phrases-output.txt
- /project/app/browser-b4-goal-fragments-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt
- /project/app/browser-p5-unmastered-output.txt
截图：
- /project/app/screenshot-writing-new-lim1.png
- /project/app/screenshot-writing-new-lim2.png
- /project/app/screenshot-writing-new-lim3.png
- /project/app/screenshot-writing-new-lim4.png
- /project/app/screenshot-writing-new-essay1.png
- /project/app/screenshot-writing-new-essay2.png
- /project/app/screenshot-writing-new-essay-prev-good.png
- /project/app/screenshot-b4-goal-frag1-review.png
- /project/app/screenshot-b4-goal-frag2-review.png
- /project/app/screenshot-b4-goal-frag1-retry.png
- /project/app/screenshot-b4-goal-frag2-retry.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 贴上更长的限制短语仍能掌握（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-writing-stuffed-limit.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

没有把「三行只来自」「这些行只来自」「这个结果只来自」「只是导出点击」加进拒绝名单。这些短语贴在无关句子后面，不等于说明了这个结果为什么不能证明所有律所都要按钮。

局限说明要写出这个结果只说明了什么，或者把范围限制写成原因。
- 1-03「不能证明所有律所都要按钮，今天天气不错，只是导出点击」不能掌握。
- 1-03「不能证明所有律所都要按钮，今天天气不错，三行只来自两家律所」不能掌握。
- 1-03「不能证明所有律所都要按钮，随便写一句，这些行只来自部分律所」不能掌握。
- 1-03「不能证明按钮，今天天气不错，这个结果只来自两家律所」不能掌握。

短但写出了原因的说明继续能掌握：「不能证明所有律所都要按钮，因为三行只来自两家律所。」
合格局限说明继续能掌握：「不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。」

验证办法要写出要核对包含什么。停在「是否包含」不算写出验证办法。
- 1-06「接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看这些会话是否包含」不能掌握。
- 「验证办法查看这些会话是否包含咨询记录」继续能掌握。
此前合格的作文「假设是当事人需要这些记录」继续能掌握。

上一轮已经拒绝的四组局限说明和两组作文，浏览器重跑后仍不能掌握。

B4 没有再改。rewriteJudge.ts 仍是 16:21:10。两组变体 B 目标片段复习不能完成，重试不能掌握。此前合格的变体 B 继续能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」

P-4 至 P-8 重跑后仍成立。提示 3 不显示成功。已经掌握的 1-03 保持已掌握。未掌握时用提示 3 仍是进行中。信任分不变。

单元测试 12 个文件、105 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-writing-stuffed-limit-output.txt
- /project/app/browser-writing-new-phrases-output.txt
- /project/app/browser-b4-goal-fragments-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt
- /project/app/browser-p5-unmastered-output.txt
截图：
- /project/app/screenshot-writing-stuffed-lim1.png
- /project/app/screenshot-writing-stuffed-lim2.png
- /project/app/screenshot-writing-stuffed-lim3.png
- /project/app/screenshot-writing-stuffed-lim4.png
- /project/app/screenshot-writing-stuffed-lim-short.png
- /project/app/screenshot-writing-stuffed-essay1.png
- /project/app/screenshot-writing-stuffed-essay-verify.png
- /project/app/screenshot-writing-stuffed-essay-prev-good.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 加上原因词后仍能掌握（工程师，2026-12-14 北京时间）

这不是阶段 1 完成。仍待复核。按 /project/handoffs/stage1-fix-writing-cause-words.md，这次先不安排专家复核，也不安排再试玩。没有把 /project/curriculum/stage1-retry-variants.md 做进程序。

没有把「因为」「所以」「这只说明」「检索结果」加进拒绝名单。出现这些词，不等于说明了这个结果为什么不能证明所有律所都要按钮，也不等于写出了验证办法。

局限说明要写出这个结果只说明了什么，或这些行来自哪些律所。如果限制说明前面夹着和这个结果无关的句子，不算说明。写出了结果只说明什么的短句，不要求前面有「这」。
- 1-03「不能证明所有律所都要按钮，今天天气不错，因为三行只来自两家律所」不能掌握。
- 1-03「不能证明所有律所都要按钮，随便写一句，所以这些行只来自部分律所」不能掌握。
- 1-03「不能证明所有律所都要按钮，今天天气不错，这只说明导出点击」不能掌握。
- 1-03「不能证明所有律所都要按钮，这只是这一周天气不错导出点击」不能掌握。
- 1-03「不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件」重新能掌握。
- 1-03「不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。」重新能掌握。

验证办法要写出怎样查看。只在无关内容后面出现「检索结果」，不算验证办法。
- 1-06「接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法天气不错检索结果」不能掌握。
- 「验证办法查看这些会话是否包含咨询记录」继续能掌握。
此前合格的作文继续能掌握。短但写出原因的说明「不能证明所有律所都要按钮，因为三行只来自两家律所。」继续能掌握。合格局限说明继续能掌握。

上一轮已经拒绝的更长限制短语和停在「是否包含」的作文，浏览器重跑后仍不能掌握。

B4 没有再改。rewriteJudge.ts 仍是 16:21:10。两组变体 B 目标片段复习不能完成，重试不能掌握。此前合格的变体 B 继续能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」

P-4 至 P-8 重跑后仍成立。提示 3 不显示成功。已经掌握的 1-03 保持已掌握。未掌握时用提示 3 仍是进行中。信任分不变。

单元测试 12 个文件、115 项通过。输出 /project/app/test-output.txt。
浏览器核对：
- /project/app/browser-writing-cause-words-output.txt
- /project/app/browser-writing-cause-isolated-output.txt
- /project/app/browser-writing-stuffed-limit-output.txt
- /project/app/browser-b4-goal-fragments-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt
- /project/app/browser-p5-unmastered-output.txt
截图：
- /project/app/screenshot-writing-cause-lim1.png
- /project/app/screenshot-writing-cause-lim2.png
- /project/app/screenshot-writing-cause-lim3.png
- /project/app/screenshot-writing-cause-lim4.png
- /project/app/screenshot-writing-cause-lim-short6.png
- /project/app/screenshot-writing-cause-lim-short7.png
- /project/app/screenshot-writing-cause-lim-short.png
- /project/app/screenshot-writing-cause-essay1.png
- /project/app/screenshot-writing-cause-essay-verify.png
- /project/app/screenshot-writing-cause-essay-prev-good.png

本地打开：cd /project/app && npm install && npm run build && npm run preview ，地址 http://127.0.0.1:5173/ 。

## 无关句子带上题目里的词（stage1-fix-writing-topic-word）

改动在 /project/app/src/engine/writing.ts（16:38:25）。局限说明不再因为前一句出现导出、律所、点击、按钮或记录，就把它当成在说明结果。前面的分句必须是否定、本身在说明限制，或以「而且」「并且」「同时」接上说明。验证办法若靠「检索结果」，必须紧接着写出查看动作，或写出要看的会话、请求或记录。「查看」后面先写无关内容再出现「检索结果」，不算验证办法。没有把这些新词单独加进拒绝名单。

浏览器核对，依据摘原句，自评按页面提交：

- 1-03「不能证明所有律所都要按钮，今天天气不错的导出，因为三行只来自两家律所」不能掌握，仍是进行中。
- 1-03「不能证明所有律所都要按钮，随便写一句律所，所以这些行只来自部分律所」不能掌握，仍是进行中。
- 1-03「不能证明所有律所都要按钮，今天天气不错的点击，这只说明这一周有导出点击」不能掌握，仍是进行中。
- 1-03「不能证明所有律所都要按钮，今天天气不错按钮，三行只来自两家律所」不能掌握，仍是进行中。
- 1-06「接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果」不能掌握，仍是进行中。

单独重开进度后仍能掌握：

- 「不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件」
- 「不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。」
- 「不能证明所有律所都要按钮，因为三行只来自两家律所。」
- 「验证办法看检索结果」
- 「验证办法查看这些会话是否包含咨询记录」
- 此前合格的作文

单元测试覆盖上面四组不能掌握、两句短说明、短原因说明、合格局限说明、「验证办法看检索结果」、查看会话或请求是否包含咨询记录，以及此前合格的作文。此前点名拒绝的写作作答仍在测试里要求拒绝。12 个文件、127 项通过。输出 /project/app/test-output.txt。

B4 没有再改。rewriteJudge.ts 仍是 16:21:10。两组变体 B 目标片段复习不能完成，重试不能掌握。此前合格的变体 B 继续能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」

P-4 至 P-8 重跑后仍成立。P-2「今天天气不错」仍是进行中，合格局限说明仍已掌握。P-3「随便写一句测试。」仍是进行中，合格作文仍已掌握。P-4 反馈用中文维度名。P-7 错答反馈写出错在哪、为什么和下次怎么做。P-8 未完成诊断离开后是已离开。提示 3 不显示成功。已经掌握的 1-03 保持已掌握。未掌握时用提示 3 仍是进行中。信任分不变。

浏览器核对：

- /project/app/browser-writing-topic-word-output.txt
- /project/app/browser-writing-topic-isolated-output.txt
- /project/app/browser-writing-topic-short-verify-output.txt
- /project/app/browser-b4-goal-fragments-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt

截图：

- /project/app/screenshot-writing-topic-lim1.png
- /project/app/screenshot-writing-topic-lim2.png
- /project/app/screenshot-writing-topic-lim3.png
- /project/app/screenshot-writing-topic-lim4.png
- /project/app/screenshot-writing-topic-essay1.png
- /project/app/screenshot-writing-topic-lim-short6.png
- /project/app/screenshot-writing-topic-lim-short7.png
- /project/app/screenshot-writing-topic-iso-short6.png
- /project/app/screenshot-writing-topic-iso-short7.png
- /project/app/screenshot-writing-topic-iso-short-reason.png
- /project/app/screenshot-writing-topic-essay-short-verify.png
- /project/app/screenshot-writing-topic-essay-verify.png
- /project/app/screenshot-writing-topic-essay-prev-good.png

仍待复核。不称为阶段 1 完成。未部署公网。

## 无关句子带上连接词或否定词（stage1-fix-writing-connector）

改动在 /project/app/src/engine/writing.ts（16:43:58）。前面的分句不再因为以「而且」「并且」「同时」开头，或句子里出现「不能」「无法」「不足」，就算在说明限制。前面的分句必须是对「所有律所都要按钮」的否定、本身在说明这个结果的限制，或写出结果没有说明律所要拿导出做什么。连接词本身不算说明。没有把这些词单独加进拒绝名单。

浏览器每次单独重开进度，依据摘原句：

- 1-03「不能证明所有律所都要按钮，而且今天天气不错，因为三行只来自两家律所」不能掌握，仍是进行中。
- 1-03「不能证明所有律所都要按钮，并且今天天气不错，三行只来自两家律所」不能掌握，仍是进行中。
- 1-03「不能证明所有律所都要按钮，同时随便写一句，所以这些行只来自部分律所」不能掌握，仍是进行中。
- 1-03「不能证明所有律所都要按钮，今天天气不错也不能，因为三行只来自两家律所」不能掌握，仍是进行中。
- 1-03「不能证明所有律所都要按钮，今天天气无法判断，这只说明这一周有导出点击」不能掌握，仍是进行中。
- 「不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件」仍能掌握。
- 「不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。」仍能掌握。
- 「不能证明所有律所都要按钮，因为三行只来自两家律所。」仍能掌握。
- 合格局限说明，包括「而且没有说明提出按钮的律所要拿导出结果做什么」，仍能掌握。
- 「验证办法查看天气不错检索结果」仍不能掌握，1-06 仍是进行中。
- 「验证办法看检索结果」、「验证办法查看这些会话是否包含咨询记录」和此前合格的作文仍能掌握。

上一轮题目词那四组局限说明，浏览器重跑后仍不能掌握。

单元测试 12 个文件、140 项通过。输出 /project/app/test-output.txt。

B4 没有再改。rewriteJudge.ts 仍是 16:21:10。两组变体 B 目标片段复习不能完成，重试不能掌握。此前合格的变体 B 继续能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」

P-4 至 P-8 重跑后仍成立。提示 3 不显示成功。已经掌握的 1-03 保持已掌握。未掌握时用提示 3 仍是进行中。信任分不变。

浏览器核对：

- /project/app/browser-writing-connector-output.txt
- /project/app/browser-writing-topic-word-output.txt
- /project/app/browser-b4-goal-fragments-output.txt
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt

截图：

- /project/app/screenshot-writing-connector-lim1.png
- /project/app/screenshot-writing-connector-lim2.png
- /project/app/screenshot-writing-connector-lim3.png
- /project/app/screenshot-writing-connector-lim4.png
- /project/app/screenshot-writing-connector-lim5.png
- /project/app/screenshot-writing-connector-lim-short6.png
- /project/app/screenshot-writing-connector-lim-short7.png
- /project/app/screenshot-writing-connector-lim-short.png
- /project/app/screenshot-writing-connector-lim-good.png
- /project/app/screenshot-writing-connector-essay-weather.png
- /project/app/screenshot-writing-connector-essay-short-verify.png
- /project/app/screenshot-writing-connector-essay-verify.png
- /project/app/screenshot-writing-connector-essay-prev-good.png

仍待复核。不称为阶段 1 完成。未部署公网。

## 2026-12-15 中间只插否定词的局限说明

交接：/project/handoffs/stage1-fix-writing-bare-denial.md

改动：/project/app/src/engine/writing.ts（2026-12-15 16:12:01）。局限说明按分句看。开头的「不能。」仍算在回答这道题能不能证明。后面的分句只有在否定了「所有律所都要按钮」这个说法、说明了这个结果只说明什么或样本来自哪些律所、或接着说明没有写出律所要拿导出结果做什么时，才算在支撑这个限制。中间只剩否定词的分句不再因为去掉连接词后只剩「不能」「无法」就被当成说明。没有把这些词加成拒绝名单。

改前，制作人点名的五组在当前判定里都能通过。改后这五组不能掌握：

1. 不能证明所有律所都要按钮，而且不能，因为三行只来自两家律所
2. 不能证明所有律所都要按钮，并且无法，因为三行只来自两家律所
3. 不能证明所有律所都要按钮，同时无法，三行只来自两家律所
4. 不能证明所有律所都要按钮，不能，因为三行只来自两家律所
5. 不能证明所有律所都要按钮，无法，因为三行只来自两家律所

仍能掌握：两句短说明、短原因说明、合格局限说明「不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。」、「验证办法看检索结果」、写出检查内容的作文、此前合格的作文。

「验证办法查看天气不错检索结果」仍不能掌握。连接词五组和题目词四组仍不能掌握。

自动化测试：12 个文件，156 项通过。输出：/project/app/test-output.txt

浏览器核对，每次从新进度开始，本机预览 http://127.0.0.1:5173/ ，构建产物 assets/index-AJLRdwom.js：

- /project/app/browser-writing-bare-denial-output.txt
  - BARE1 至 BARE5：1-03 进行中
  - CONNECTOR1、TOPIC1：1-03 进行中
  - LIM_SHORT_ONLY_SHOWS、LIM_QUERY_ONLY_SHOWS、LIM_SHORT_REASON、LIM_GOOD：1-03 已掌握
  - ESSAY_WEATHER：1-06 进行中
  - ESSAY_SHORT_VERIFY、ESSAY_VERIFY_CONTENT、ESSAY_PREVIOUS_GOOD：1-06 已掌握
  - CONSOLE_CLEAN
- /project/app/browser-writing-connector-output.txt：连接词五组仍是 1-03 进行中
- /project/app/browser-writing-topic-word-output.txt：题目词四组仍是 1-03 进行中
- /project/app/browser-b4-goal-fragments-output.txt：两组变体 B 目标片段复习不能完成，重试不能掌握。此前合格的变体 B 仍能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt

P-4 至 P-8 重跑后仍成立。P-8 显示已离开。P-2 天气说明仍是进行中，合格局限说明已掌握。P-6 在 375px 下日期完整可见。P-3 随便写一句仍是进行中，合格作文已掌握。P-4 用中文维度名。P-7 写出错在哪、为什么、下次怎么做。提示 3 不显示成功。已经掌握的保持已掌握，信任 62 到 62。未掌握时仍是进行中，信任 60 到 60。

B4 没有再改。rewriteJudge.ts 仍是 2026-12-14 16:21:10。/project/curriculum/stage1-retry-variants.md 没有做进程序。

截图：

- /project/app/screenshot-writing-bare-denial-lim1.png
- /project/app/screenshot-writing-bare-denial-lim2.png
- /project/app/screenshot-writing-bare-denial-lim3.png
- /project/app/screenshot-writing-bare-denial-lim4.png
- /project/app/screenshot-writing-bare-denial-lim5.png
- /project/app/screenshot-writing-bare-denial-lim-short6.png
- /project/app/screenshot-writing-bare-denial-lim-short7.png
- /project/app/screenshot-writing-bare-denial-lim-short.png
- /project/app/screenshot-writing-bare-denial-lim-good.png
- /project/app/screenshot-writing-bare-denial-essay-weather.png
- /project/app/screenshot-writing-bare-denial-essay-short-verify.png
- /project/app/screenshot-writing-bare-denial-essay-verify.png
- /project/app/screenshot-writing-bare-denial-essay-prev-good.png

仍待复核。不称为阶段 1 完成。未部署公网。

## 2026-12-15 中间插入没有说明结果的分句，以及连接词后的样本限制

交接：/project/handoffs/stage1-fix-writing-empty-middle.md

改动：/project/app/src/engine/writing.ts（2026-12-15 16:23:37）。

中间分句只有在否定了「所有律所」这个说法，或说出缺的是律所要拿导出结果做什么时，才算在支撑限制。只说「没有说明结果」、或只重复「不能证明按钮」，不再因为含有「没有说明」或「不能证明」就算作说明。没有把这些短语加进拒绝名单。

说明分句先去掉开头的「而且」「并且」「同时」，再看它有没有写出样本限制。所以「不能证明所有律所都要按钮，而且三行只来自两家律所。」能掌握。

改前，制作人点名的第 1 至第 4 组能通过，第 5 句不能掌握。改后：

1. 不能证明所有律所都要按钮，没有说明结果，因为三行只来自两家律所：不能掌握
2. 不能证明所有律所都要按钮，没有说明结果，这只说明这一周有导出点击：不能掌握
3. 不能证明所有律所都要按钮，而且没有说明结果，因为三行只来自两家律所：不能掌握
4. 不能证明所有律所都要按钮，不能证明按钮，因为三行只来自两家律所：不能掌握
5. 不能证明所有律所都要按钮，而且三行只来自两家律所。：能掌握

仍能掌握：两句短说明、短原因说明、合格局限说明（含「而且没有说明提出按钮的律所要拿导出结果做什么」）、开头的「不能。」、「验证办法看检索结果」、写出检查内容的作文、此前合格的作文。

空否定五组、连接词五组、题目词四组仍不能掌握。「验证办法查看天气不错检索结果」仍不能掌握。

自动化测试：12 个文件，174 项通过。输出：/project/app/test-output.txt

浏览器核对，每次从新进度开始，本机预览 http://127.0.0.1:5173/ ，构建产物 assets/index-glxpLxrF.js：

- /project/app/browser-writing-empty-middle-output.txt
  - EMPTY1 至 EMPTY4：1-03 进行中
  - CONNECTOR_ROWS：1-03 已掌握
  - BARE1、CONNECTOR1、TOPIC1：1-03 进行中
  - LIM_SHORT_ONLY_SHOWS、LIM_QUERY_ONLY_SHOWS、LIM_SHORT_REASON、LIM_GOOD：1-03 已掌握
  - ESSAY_WEATHER：1-06 进行中
  - ESSAY_SHORT_VERIFY、ESSAY_VERIFY_CONTENT、ESSAY_PREVIOUS_GOOD：1-06 已掌握
  - CONSOLE_CLEAN
- /project/app/browser-writing-bare-denial-output.txt：空否定五组仍是 1-03 进行中
- /project/app/browser-writing-connector-output.txt：连接词五组仍是 1-03 进行中
- /project/app/browser-writing-topic-word-output.txt：题目词四组仍是 1-03 进行中
- /project/app/browser-b4-goal-fragments-output.txt：两组变体 B 目标片段复习不能完成，重试不能掌握。此前合格的变体 B 仍能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt

P-4 至 P-8 重跑后仍成立。

B4 没有再改。rewriteJudge.ts 仍是 2026-12-14 16:21:10。/project/curriculum/stage1-retry-variants.md 没有做进程序。

截图：

- /project/app/screenshot-writing-empty-middle-lim1.png
- /project/app/screenshot-writing-empty-middle-lim2.png
- /project/app/screenshot-writing-empty-middle-lim3.png
- /project/app/screenshot-writing-empty-middle-lim4.png
- /project/app/screenshot-writing-empty-middle-connector-rows.png
- /project/app/screenshot-writing-empty-middle-lim-good.png
- /project/app/screenshot-writing-empty-middle-lim-short.png
- /project/app/screenshot-writing-empty-middle-essay-weather.png
- /project/app/screenshot-writing-empty-middle-essay-prev-good.png

仍待复核。不称为阶段 1 完成。未部署公网。

## 2026-12-15 中间分句只重说一遍否定

交接：/project/handoffs/stage1-fix-writing-repeated-denial.md

改动：/project/app/src/engine/writing.ts（2026-12-15 16:30:53）。开头那一句否定仍然算回答这道题能不能证明。后面的分句如果只是把「不能证明」「无法证明」这类否定重说一遍，即使带上「所有律所」，也不再算作在说明这个结果。没有把这些短语加进拒绝名单。

改前，制作人点名的四组能通过。改后这四组不能掌握：

1. 不能证明所有律所都要按钮，无法证明所有律所，因为三行只来自两家律所
2. 不能证明所有律所都要按钮，无法证明所有律所，这只说明这一周有导出点击
3. 不能证明所有律所都要按钮，不能证明所有律所都要按钮，因为三行只来自两家律所
4. 不能证明所有律所都要按钮，而且无法证明所有律所，因为三行只来自两家律所

仍能掌握：「不能证明所有律所都要按钮，而且三行只来自两家律所。」、两句短说明、短原因说明、合格局限说明（含「而且没有说明提出按钮的律所要拿导出结果做什么」）、「验证办法看检索结果」、写出检查内容的作文、此前合格的作文。

空中间分句四组、空否定五组、连接词五组、题目词四组仍不能掌握。「验证办法查看天气不错检索结果」仍不能掌握。

自动化测试：12 个文件，190 项通过。输出：/project/app/test-output.txt

浏览器核对，每次从新进度开始，本机预览 http://127.0.0.1:5173/ ，构建产物 assets/index-tE-jQXBK.js：

- /project/app/browser-writing-repeated-denial-output.txt
  - REPEAT1 至 REPEAT4：1-03 进行中
  - CONNECTOR_ROWS：1-03 已掌握
  - EMPTY1、BARE1、CONNECTOR1、TOPIC1：1-03 进行中
  - LIM_SHORT_ONLY_SHOWS、LIM_QUERY_ONLY_SHOWS、LIM_SHORT_REASON、LIM_GOOD：1-03 已掌握
  - ESSAY_WEATHER：1-06 进行中
  - ESSAY_SHORT_VERIFY、ESSAY_VERIFY_CONTENT、ESSAY_PREVIOUS_GOOD：1-06 已掌握
  - CONSOLE_CLEAN
- /project/app/browser-writing-empty-middle-output.txt
- /project/app/browser-writing-bare-denial-output.txt
- /project/app/browser-writing-connector-output.txt
- /project/app/browser-writing-topic-word-output.txt
- /project/app/browser-b4-goal-fragments-output.txt：两组变体 B 目标片段复习不能完成，重试不能掌握。此前合格的变体 B 仍能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt

P-4 至 P-8 重跑后仍成立。

B4 没有再改。rewriteJudge.ts 仍是 2026-12-14 16:21:10。/project/curriculum/stage1-retry-variants.md 没有做进程序。

截图：

- /project/app/screenshot-writing-repeated-denial-lim1.png
- /project/app/screenshot-writing-repeated-denial-lim2.png
- /project/app/screenshot-writing-repeated-denial-lim3.png
- /project/app/screenshot-writing-repeated-denial-lim4.png
- /project/app/screenshot-writing-repeated-denial-connector-rows.png
- /project/app/screenshot-writing-repeated-denial-lim-good.png

仍待复核。不称为阶段 1 完成。未部署公网。

## 2026-12-15 「没有说明……做什么」分句夹进无关词

交接：/project/handoffs/stage1-fix-writing-purpose-stuffing.md

改动：/project/app/src/engine/writing.ts（2026-12-15 16:39:57）。中间分句要整句说出缺的是律所要拿导出结果做什么，才算在支撑限制。在这句前后夹进别的内容，不再因为含有「没有说明」、律所和「做什么」就算作说明。没有把「天气」或新出现的短语加进拒绝名单。

改前，「不能证明所有律所都要按钮，没有说明结果律所要做什么天气，因为三行只来自两家律所」能通过。改后这句不能掌握。

仍能掌握：
- 不能证明所有律所都要按钮，没有说明律所要做什么，因为三行只来自两家律所
- 不能证明所有律所都要按钮，没有说明提出按钮的律所要拿导出结果做什么，因为三行只来自两家律所
- 不能证明所有律所都要按钮，而且三行只来自两家律所。
- 两句短说明、短原因说明、合格局限说明（含「而且没有说明提出按钮的律所要拿导出结果做什么」）
- 「验证办法看检索结果」、写出检查内容的作文、此前合格的作文

重说否定、空中间分句、空否定、连接词、题目词各组仍不能掌握。「验证办法查看天气不错检索结果」仍不能掌握。

自动化测试：12 个文件，204 项通过。输出：/project/app/test-output.txt

浏览器核对，每次从新进度开始，本机预览 http://127.0.0.1:5173/ ，构建产物 assets/index-CPaN1zWY.js：

- /project/app/browser-writing-purpose-stuffing-output.txt
  - STUFFED：1-03 进行中
  - PURPOSE_SHORT、PURPOSE_FULL、CONNECTOR_ROWS：1-03 已掌握
  - REPEAT1、EMPTY1：1-03 进行中
  - LIM_SHORT_ONLY_SHOWS、LIM_QUERY_ONLY_SHOWS、LIM_SHORT_REASON、LIM_GOOD：1-03 已掌握
  - ESSAY_WEATHER：1-06 进行中
  - ESSAY_SHORT_VERIFY、ESSAY_VERIFY_CONTENT、ESSAY_PREVIOUS_GOOD：1-06 已掌握
  - CONSOLE_CLEAN
- /project/app/browser-writing-repeated-denial-output.txt
- /project/app/browser-writing-bare-denial-output.txt
- /project/app/browser-writing-connector-output.txt
- /project/app/browser-writing-topic-word-output.txt
- /project/app/browser-b4-goal-fragments-output.txt：两组变体 B 目标片段仍拒绝。此前合格的变体 B 仍能完成复习并掌握重试。掌握后说明仍是「1-01 已掌握。」
- /project/app/browser-playtest-fixes-output.txt
- /project/app/browser-p5-hint3-output.txt

P-4 至 P-8 重跑后仍成立。

B4 没有再改。rewriteJudge.ts 仍是 2026-12-14 16:21:10。/project/curriculum/stage1-retry-variants.md 没有做进程序。

截图：

- /project/app/screenshot-writing-purpose-stuffing-lim1.png
- /project/app/screenshot-writing-purpose-stuffing-purpose-short.png
- /project/app/screenshot-writing-purpose-stuffing-purpose-full.png
- /project/app/screenshot-writing-purpose-stuffing-connector-rows.png
- /project/app/screenshot-writing-purpose-stuffing-lim-good.png

仍待复核。不称为阶段 1 完成。未部署公网。


## 2026-12-15 接入 1-03、1-06、1-12 重试变体

交接：/project/handoffs/stage1-implement-retry-variants.md  
课程：/project/curriculum/stage1-retry-variants.md（已评审通过）

改动文件：
- /project/app/src/engine/retry.ts — 通用抽取 startLevelRetry / pickRetryVariantId；保留 1-01 的 pickRetryVariant / startRetryVariant
- /project/app/src/engine/writing.ts — 局限说明可按 topic（export_button / download_button）；作文可按 essayTopic（export / progress / followup）；正题默认行为不变
- /project/app/src/content/slice.json — 为 1-03、1-06、1-12 写入各 2 道 retryVariants
- /project/app/src/main.ts — 正题未掌握或提示 3 后可开始变体重试；变体提示重置；提示 3 不算掌握
- /project/app/tests/retry-variants.test.ts — 抽取规则、变体参考解/错解、写作主题、正题塞词回归
- /project/app/scripts/browser-retry-variants.mjs — 浏览器核对三关重试

行为：
- 第一次进入 1-03 / 1-06 / 1-12 仍是正题。
- 正题提交后未掌握，或这一次用了提示 3，出现「开始变体重试」；重试从该关 2 道变体里抽，不再做正题。
- 优先抽还没用过的变体；都用过则抽离上次更久的那一道。
- 变体提示重新开始，不带正题提示 3。
- 用了提示 3 的这一次不算掌握；已掌握记录保留。
- 变体与正题同一掌握线。1-03 查询与局限分开；1-06 写作自评；1-12 保留空条目与 kind。
- 1-01 掌握后上方说明仍是「1-01 已掌握。」

自动化测试：13 个文件，218 项通过（原 204 + 新加重试变体）。输出：/project/app/test-output.txt

构建产物：assets/index-isN8PZw-.js。本机预览 http://127.0.0.1:5173/ 已服务新 dist。

浏览器核对 /project/app/browser-retry-variants-output.txt：
- 103_FIRST_ENTRY MAIN；103_VARIANT 换日期范围；103_VARIANT_RESULT 已掌握
- 106_FIRST_ENTRY MAIN；106_VARIANT 当事人重复追问时的说明；106_VARIANT_RESULT 已掌握
- 112_FIRST_ENTRY MAIN；112_VARIANT 整理工单标题列表；112_VARIANT_RESULT 已掌握
- 103_FRESH_IS_MAIN true；CONSOLE_CLEAN

截图：
- /project/app/screenshot-retry-103-variant.png
- /project/app/screenshot-retry-103-mastered.png
- /project/app/screenshot-retry-106-variant.png
- /project/app/screenshot-retry-106-mastered.png
- /project/app/screenshot-retry-112-variant.png
- /project/app/screenshot-retry-112-mastered.png

回归（重跑后仍成立）：
- purpose-stuffing：STUFFED 不能掌握；PURPOSE_SHORT / PURPOSE_FULL / CONNECTOR_ROWS / 合格局限与短说明仍能掌握；ESSAY_WEATHER 不能掌握；合格作文仍能掌握。/project/app/browser-writing-purpose-stuffing-output.txt
- repeated-denial / bare-denial / connector / topic-word：拒绝组仍不能掌握；合格说明与作文仍能掌握。
- B4：两组目标片段复习不能完成、重试不能掌握；此前合格变体 B 仍能完成复习并掌握重试；掌握后说明仍是「1-01 已掌握。」/project/app/browser-b4-goal-fragments-output.txt
- playtest P-4 至 P-8：/project/app/browser-playtest-fixes-output.txt（IndexedDB 删库后偶发 1-03 仍 locked，重跑通过）
- P-5：提示 3 不显示成功；已掌握保持；不算掌握的尝试不增加信任。/project/app/browser-p5-hint3-output.txt

仍待复核。不称为阶段 1 完成。未部署公网。


## 2026-12-15 1-06 变体写作与正题同一条掌握线

交接：/project/handoffs/stage1-fix-retry-variant-writing.md

问题：1-06 变体 A/B 把「委托进度」「进度」「重复追问」等题目词算作写出了场景或完成标准；验证办法里检索结果或会话前夹进无关词（如「天气不错」）仍算写出验证办法。正题上同样只排词的作文不能掌握。

改动文件：
- /project/app/src/engine/writing.ts — essayCoversProgress / essayCoversFollowup 与正题同一结构：场景要有动作（要/想/用 + 查/告诉等，或「在当事人询问…」），完成标准要有抽查后的可检查结果（回复/给出/指出…），验证办法与正题一样不允许在「查看」与「检索结果/会话」之间夹无关词，也不能只排题目词。未把第 1–4 句或「天气」写进拒绝名单。
- /project/app/tests/retry-variants.test.ts — 覆盖第 1–4 句不能掌握，合格变体样例仍能掌握，正题堆叠与天气验证保持原结果。
- /project/app/scripts/browser-fix-retry-variant-writing.mjs — 浏览器核对两道变体上第 1–4 句与合格作文。
- /project/app/scripts/browser-writing-connector.mjs — 删库后 1-03 仍 locked 时增加与其它脚本相同的重试开始（不改判定）。

未改：rewriteJudge.ts；retry 抽取与变体重试流程；B4；P-4 至 P-8 逻辑。

判定结果（自动化 + 快速调用）：
1. 变体 A「接待律师 委托进度。抽查进度。假设检索没有取到进度。验证办法查看检索结果」→ mastered false（缺场景、缺可检查完成标准）
2. 变体 A「…验证办法查看天气不错检索结果」→ mastered false（缺场景、完成标准、验证办法）
3. 变体 B「接待律师 重复追问。抽查重复追问。…验证办法查看重复追问的会话」→ mastered false
4. 变体 B「…验证办法查看天气不错重复追问的会话」→ mastered false
合格 progressGood / followupGood → mastered true；正题 exportGood、短验证「看检索结果」→ true；正题天气验证、正题堆叠、照搬导出到变体 → false。

自动化测试：13 个文件，219 项通过（原 218 + 1）。输出：/project/app/test-output.txt

构建：assets/index-CuH0Ly4B.js。本机预览 http://127.0.0.1:5173/

浏览器核对 /project/app/browser-fix-retry-variant-writing-output.txt：
- 第一次进入仍是 MAIN；重试进入变体
- 变体 B：B_STACK / B_WEATHER → 进行中；B_GOOD → 已掌握
- 变体 A：A_STACK / A_WEATHER → 进行中；A_GOOD → 已掌握
截图：
- /project/app/screenshot-fix-variant-writing-a-stack.png
- /project/app/screenshot-fix-variant-writing-a-weather.png
- /project/app/screenshot-fix-variant-writing-a-good.png
- /project/app/screenshot-fix-variant-writing-b-stack.png
- /project/app/screenshot-fix-variant-writing-b-weather.png
- /project/app/screenshot-fix-variant-writing-b-good.png
- /project/app/screenshot-fix-variant-writing-entry.png

回归（重跑后仍成立）：
- browser-retry-variants.mjs：三关第一次 MAIN，变体重试可掌握
- purpose-stuffing / repeated-denial / bare-denial / connector / topic-word：拒绝组仍不能掌握；合格说明与作文仍能掌握；ESSAY_WEATHER 进行中；短验证与此前合格作文已掌握
- B4：目标片段仍拒绝；合格变体 B 仍能复习与掌握重试；掌握后说明仍是「1-01 已掌握。」
- playtest P-4 至 P-8、P-5 提示 3：仍成立

仍待复核。不称为阶段 1 完成。未部署公网。

复核前补跑：2026-12-15 17:2x 重跑 /project/app/scripts/browser-retry-variants.mjs，输出 /project/app/browser-retry-variants-output.txt。当前构建 assets/index-CuH0Ly4B.js。三关第一次进入仍是正题。未掌握后重试进入变体：1-03「换日期范围」、1-06「委托进度查询」、1-12「整理工单标题列表」，并在变体上已掌握。CONSOLE_CLEAN。

仍待复核。不称为阶段 1 完成。未部署公网。


## 1-06 变体跟进：场景须是当事人重复追问；完成标准不能截到「此前」「回复给出」（2026-12-15 17:34 CST）

交接：/project/handoffs/stage1-fix-retry-variant-followup-scene.md

问题：变体 B 只要在「接待律师」和「重复追问」之间放「要/想/得/在/面对」，就当成写出了场景；完成标准只要出现「回复/指出」再接「此前/还缺」就算可检查。变体 A「抽查进度询问回复给出。」在场景已写出时仍能掌握。

改动（只改 /project/app/）：
- /project/app/src/engine/writing.ts
  - essayCoversFollowup：场景改为必须出现「当事人…重复追问/反复问」，且文中有接待律师/律师/助理；接待律师自己「要/想/在重复追问」不算场景。
  - essayCoversFollowup：完成标准只看「假设/未验证」之前；须写出此前已说明的「内容/事项…」或仍缺的「事项/内容…」，不能截到「此前」「已说明」「还缺」。
  - essayCoversProgress：完成标准只看假设之前；须「抽查…进度询问」且「回复/给出…进度」，不能停在「回复给出」。
- /project/app/tests/retry-variants.test.ts：新增第 1–5 句不能掌握的用例；合格样例与上次四句堆叠仍覆盖。
- /project/app/scripts/browser-fix-retry-variant-followup-scene.mjs：浏览器核对脚本。

判定结果（各维度 4 分、依据摘原文）：
1. 变体 B「接待律师要重复追问…回复指出此前」→ mastered false（无谁和场景 + 无可检查完成标准）
2. 变体 B「接待律师想重复追问…此前已说明」→ mastered false
3. 变体 B「接待律师在重复追问…指出此前」→ mastered false
4. 变体 B「同一位当事人重复追问…回复指出此前」→ mastered false（场景过、完成标准不过）
5. 变体 A「…抽查进度询问回复给出。」→ mastered false（场景过、完成标准不过）
- progressGood / followupGood → mastered true
- 上次四句堆叠/天气 → 仍 false
- 正题 exportGood、短验证「看检索结果」→ true；正题天气验证 → false；照搬导出到变体 → false

自动化测试：13 个文件，220 项通过（原 219 + 1）。输出：/project/app/test-output.txt

构建：assets/index-B4xhfBKi.js。本机预览 http://127.0.0.1:5173/

浏览器核对 /project/app/browser-fix-retry-variant-followup-scene-output.txt：
- 第一次进入仍是 MAIN；重试进入变体
- 变体 B：B1/B2/B3/B4 → 进行中；B_GOOD → 已掌握
- 变体 A：A5 → 进行中；A_GOOD → 已掌握
截图：
- /project/app/screenshot-fix-followup-scene-entry.png
- /project/app/screenshot-fix-followup-scene-b1.png
- /project/app/screenshot-fix-followup-scene-b2.png
- /project/app/screenshot-fix-followup-scene-b3.png
- /project/app/screenshot-fix-followup-scene-b4.png
- /project/app/screenshot-fix-followup-scene-b-good.png
- /project/app/screenshot-fix-followup-scene-a5.png
- /project/app/screenshot-fix-followup-scene-a-good.png

回归（重跑后仍成立）：
- browser-retry-variants.mjs：三关第一次 MAIN，变体重试可掌握
- browser-fix-retry-variant-writing.mjs：上次四句仍进行中；合格变体仍已掌握
- purpose-stuffing / repeated-denial / bare-denial / connector / topic-word：拒绝组仍不能掌握；合格说明与作文仍能掌握；ESSAY_WEATHER 进行中；短验证与此前合格作文已掌握
- B4：目标片段仍拒绝；合格变体 B 仍能复习与掌握重试；掌握后说明仍是「1-01 已掌握。」
- playtest P-4 至 P-8、P-5 提示 3：仍成立

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。

复核前补跑：P-5 与试玩回归输出在本次写作判定修改前，已在当前构建上重跑。
- /project/app/browser-p5-hint3-output.txt：已掌握保持已掌握，提示 3 不显示成功，信任不变；未掌握保持进行中，信任不变。
- /project/app/browser-playtest-fixes-output.txt：P-2 天气说明进行中，合格局限已掌握；P-3 胡写作文进行中，合格作文已掌握；P-4 无内部字段名；P-6 375px 日期完整；P-8 已离开。CONSOLE_CLEAN。

仍待复核。不称为阶段 1 完成。未部署公网。


## 1-06 变体场景跨句/借用抽查词（scene-span）

交接：`/project/handoffs/stage1-fix-retry-variant-scene-span.md`

问题：变体 B 场景允许「当事人」与后面的「重复追问」隔开，可跨句号、可跨进完成标准里的「抽查一组重复追问」；变体 A 列出「当事人询问委托进度。接待律师。」后，后面「抽查」里的「查」被算成接待律师动作。只列题目词仍能掌握。

改动（只改 `/project/app/`）：
- `src/engine/writing.ts`
  - 新增 `essaySceneBody`：场景只看「抽查 / 假设 / 未验证 / 验证办法 / 怎样验证 / 完成标准」之前的正文，避免完成标准回填场景。
  - `essayCoversFollowup`：在 sceneBody 内要求同一处写出「当事人…重复追问」（不跨句号），且接待律师在场景里写出要做什么/得到什么（要得到/接上/说明/回复，或面对/在…当事人）；不要求「同一位」。接待律师要/想/在重复追问当事人不算当事人在重复追问。
  - `essayCoversProgress`：场景同样只看 sceneBody；第三人称「当事人询问…接待律师…」须接上要/想/用 + 查/告诉等，不能用后面「抽查」的「查」。
- `tests/retry-variants.test.ts`：新增「scene must write who and situation in one place; not borrow 抽查 words」，覆盖本次第 1–5 句不能掌握，以及不依赖「同一位」的合格写法仍能掌握。
- 浏览器：`scripts/browser-fix-retry-variant-scene-span.mjs` → `browser-fix-retry-variant-scene-span-output.txt`

本次第 1–5 句（各维度 4 分摘原文）结果：
1. 变体 B「当事人重复追问。接待律师。…」→ 进行中（没有写出谁和场景）
2. 变体 B「接待律师 重复追问。当事人重复追问。…」→ 进行中
3. 变体 B「当事人。接待律师。抽查一组重复追问…」→ 进行中
4. 变体 B「接待律师要重复追问当事人。…」→ 进行中
5. 变体 A「当事人询问委托进度。接待律师。…」→ 进行中

合格变体作文：
- progressGood → 已掌握
- followupGood → 已掌握
- 「当事人重复追问同一件事时，接待律师要得到接上前次内容的说明…」（无「同一位」）→ 已掌握

自动化：`npm test` → 13 files / 221 tests passed。输出 `/project/app/test-output.txt`。

构建：`assets/index-ClGMBVlv.js`。本机预览 http://127.0.0.1:5173/

浏览器核对 `/project/app/browser-fix-retry-variant-scene-span-output.txt`：
- 第一次进入仍是 MAIN；重试进入变体
- 变体 B：B1/B2/B3/B4 → 进行中；无「同一位」合格句与 B_GOOD → 已掌握
- 变体 A：A5 → 进行中；A_GOOD → 已掌握
截图：
- /project/app/screenshot-fix-scene-span-entry.png
- /project/app/screenshot-fix-scene-span-b1.png
- /project/app/screenshot-fix-scene-span-b2.png
- /project/app/screenshot-fix-scene-span-b3.png
- /project/app/screenshot-fix-scene-span-b4.png
- /project/app/screenshot-fix-scene-span-b-no-同位.png
- /project/app/screenshot-fix-scene-span-b-good.png
- /project/app/screenshot-fix-scene-span-a5.png
- /project/app/screenshot-fix-scene-span-a-good.png

回归（重跑后仍成立）：
- browser-retry-variants.mjs：三关第一次 MAIN，变体重试可掌握
- browser-fix-retry-variant-writing.mjs：上次四句塞词仍进行中；合格变体仍已掌握
- browser-fix-retry-variant-followup-scene.mjs：上次五句仍进行中；合格变体仍已掌握；PASS true
- purpose-stuffing / repeated-denial / bare-denial / connector / topic-word：拒绝组仍不能掌握；合格说明与作文仍能掌握；ESSAY_WEATHER 进行中；短验证与此前合格作文已掌握
- B4：目标片段仍拒绝；合格变体 B 仍能复习与掌握重试；掌握后说明仍是「1-01 已掌握。」
- playtest P-4 至 P-8（handling）、P-5 提示 3（handling）：仍成立

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。


## 1-06 变体 A 场景跨句拼接 / 「助手」被当成动作（scene-span 复核后补改）

复核发现：本次点名第 1 至第 5 句已不能掌握，但变体 A 场景判定仍会跨句号，把单独列出的「接待律师。」和另一句的「要用助手」「要用得到」「想告诉」「要用查」拼成场景；第三条还把「助手」算成场景动作。

改动（只改 `/project/app/`）：
- `src/engine/writing.ts` `essayCoversProgress`：三条场景正则里的 `.` 改为 `[^。！？\n]`，不能跨句号、问号、叹号；第三条去掉「助手」，不再把单独的「助手」当场景动作。场景仍只看抽查/假设/验证之前。
- `tests/retry-variants.test.ts`：新增「progress scene cannot join a standalone 接待律师 with another sentence; 助手 alone is not an action」。
- `scripts/browser-fix-retry-variant-scene-span.mjs`：followupGood 改为另起一轮单独提交，并在提交前截作文框原文；补上变体 A 列出漏洞句和合格写法。

变体 A 列出漏洞句（加合格后半段），判定与浏览器均为不能掌握（进行中，错在哪：作文没有写出谁和场景）：
1. 「当事人询问委托进度。接待律师。要用助手。」
2. 「当事人询问委托进度。接待律师。要用得到。」
3. 「当事人询问委托进度。接待律师。想告诉。」
4. 「当事人询问委托进度。接待律师。要用查。」
5. 「接待律师。要用助手查出进度。」
6. 「当事人询问委托进度。接待律师。要用助手查出这份委托现在的进度。」

变体 A 合格写法继续能掌握：
- progressGood
- 「当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。」+ 合格后半段
- 「接待律师要用助手查出这份委托现在的进度再告诉当事人。」+ 合格后半段
- 「接待律师在当事人询问委托进度时。」+ 合格后半段

变体 B：本次点名第 1 至第 4 句继续不能掌握；无「同一位」合格句继续掌握；followupGood 另起一轮单独提交后已掌握。本次点名第 5 句（变体 A）继续不能掌握。

自动化：`npm test` → 13 files / 222 tests passed。`/project/app/test-output.txt`。
构建：`dist/assets/index-BTQpiAWp.js`；本机预览 http://127.0.0.1:5173/ 返回该文件。（`browser-retry-variants.mjs` 里的 ASSET 行是写死的旧名字，不代表实际加载的包。）

浏览器 `/project/app/browser-fix-retry-variant-scene-span-output.txt`：PASS true，CONSOLE_ERRORS NONE。
- 变体 A：A5、A_LEAK1–6 → 进行中；A_TWO、A_LAWYER_ONLY、A_WHEN、A_GOOD → 已掌握
- 变体 B：B1–B4 → 进行中；B_NO_同一位 → 已掌握；另起一轮 TEST_VARIANT_B_FOLLOWUPGOOD 提交 followupGood → 已掌握
截图：
- /project/app/screenshot-fix-scene-span-a-leak1.png … a-leak6.png
- /project/app/screenshot-fix-scene-span-a-two.png
- /project/app/screenshot-fix-scene-span-a-lawyer-only.png
- /project/app/screenshot-fix-scene-span-a-when.png
- /project/app/screenshot-fix-scene-span-a-good.png
- /project/app/screenshot-fix-scene-span-b-good-essay.png（提交前作文框，显示 followupGood 原文「接待律师面对同一位当事人重复追问同一件事时…」）
- /project/app/screenshot-fix-scene-span-b-good.png（提交后，已记为掌握；页面不再显示作文原文）
- /project/app/screenshot-fix-scene-span-b-no-同位.png
- /project/app/screenshot-fix-scene-span-b1.png … b4.png、a5.png

回归（退出码均为 0）：retry-variants、fix-retry-variant-writing、fix-retry-variant-followup-scene、purpose-stuffing、repeated-denial、bare-denial、connector、topic-word、b4-goal-fragments、playtest-fixes-handling、p5-hint3-handling，结果与上次一致。

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。


## 1-06 变体场景跨分号、顿号、冒号拼接（scene-span 第三次）

问题：点名句和句号隔开的变体 A 列出句已不能掌握，但场景匹配仍会跨过 ； ; 、 ： : ，把分开列出的「当事人询问委托进度」「接待律师」「要用助手查出进度」拼成场景。

改动（只改 `/project/app/`）：
- `src/engine/writing.ts`：`essayCoversProgress` 和 `essayCoversFollowup` 的场景正则，字符类由 `[^。！？\n]` 改为 `[^。！？；;、：:.\n]`。场景匹配不再跨句号、问号、叹号、分号、顿号、冒号、英文句点和换行。逗号不切开。没有加拒绝名单。
- `tests/retry-variants.test.ts`：新增「scene matching does not cross ； ; 、 ： : to join listed fragments」。
- `scripts/browser-fix-retry-variant-scene-span.mjs`：补上分号、顿号、冒号列出句，以及变体 B 句号、分号后接「接待律师要得到…」的合格句；progressGood 改为另起一轮单独提交。

本次列出句（各接对应变体合格后半段），判定与浏览器均为不能掌握：
- 变体 A「当事人询问委托进度；接待律师；要用助手查出进度。」
- 变体 A「当事人询问委托进度、接待律师、要用助手查出进度。」
- 变体 A「当事人询问委托进度：接待律师：要用助手查出进度。」
- 变体 B「当事人重复追问；接待律师；要得到说明。」
- 另外核对的变体 B 顿号、冒号列出句，以及半角 ; : . 隔开的变体 A 列出句，也不能掌握。

继续能掌握：
- progressGood；「当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「接待律师在当事人询问委托进度时。」（后三句加变体 A 合格后半段）
- followupGood；「当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。」；「当事人重复追问。接待律师要得到接上前次内容的说明。」；「当事人重复追问；接待律师要得到接上前次内容的说明。」（后三句加变体 B 合格后半段）
- 1-06 正题合格作文、「验证办法看检索结果」

继续不能掌握：本次点名第 1 至第 5 句、上次点名五句、更早四句塞词、句号隔开的变体 A 列出漏洞句、照搬正题导出咨询记录的作文（两道变体）、「验证办法查看天气不错检索结果」。

自动化：`npm test` → 13 files / 223 tests passed。`/project/app/test-output.txt`。
构建：`dist/assets/index-2APH769W.js`；本机预览 http://127.0.0.1:5173/ 返回该文件。

浏览器 `/project/app/browser-fix-retry-variant-scene-span-output.txt`：PASS true，CONSOLE_ERRORS NONE。
- 变体 B：B1–B4、B_PUNCT1–3 → 进行中；B_NO_同一位、另起一轮的 B_GOOD（followupGood）、B_PERIOD、B_SEMI → 已掌握
- 变体 A：A5、A_LEAK1–6、A_PUNCT1–3 → 进行中；A_TWO、另起一轮的 A_LAWYER_ONLY、A_GOOD（progressGood）、A_WHEN → 已掌握
截图：
- /project/app/screenshot-fix-scene-span-a-punct1.png … a-punct3.png
- /project/app/screenshot-fix-scene-span-b-punct1.png … b-punct3.png
- /project/app/screenshot-fix-scene-span-b-period.png、b-semi.png
- /project/app/screenshot-fix-scene-span-a-good-essay.png（progressGood 原文）
- 其余沿用 screenshot-fix-scene-span-*.png

回归：retry-variants、fix-retry-variant-writing、fix-retry-variant-followup-scene、purpose-stuffing、repeated-denial、bare-denial、connector、topic-word、b4-goal-fragments、playtest-fixes-handling 退出码 0，结果与上次一致。p5-hint3-handling 第一次退出码 1：第二段重置后点击 1-03 时按钮仍是 disabled（未解锁），超时；原样重跑一次退出码 0，已掌握与未掌握两条路径都符合预期。原因未定位，疑似该脚本重置存储时的时序问题。

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。


## 1-06 变体场景按分句判断：逗号、空格、斜杠列出句（scene-span 第四次）

问题：句号、分号、顿号、冒号隔开的列出句已不能掌握，但用逗号、空格、斜杠隔开、把「接待律师」单独列成一项的写法仍能覆盖。

改动（只改 `/project/app/`）：
- `src/engine/writing.ts`：新增 `essaySceneClauses`，按 。！？；;、：:.，, / 和空白把场景正文切成分句。
  - 变体 B：某个分句写出当事人重复追问；某个分句自己写出接待律师要得到什么，或接待律师面对/在当事人。单独的「接待律师」分句不能和下一分句的动作拼起来。
  - 变体 A：某个分句自己写出接待律师和情况或动作；或相邻两个分句，一个写当事人询问委托进度，紧挨的分句自己写出接待律师要查出或告诉进度。
  - 逗号不直接作废，看每个分句自己写出了什么。没有加拒绝名单。
- `tests/retry-variants.test.ts`：新增「scene is judged by clause; comma, space, slash lists cannot master」。
- `scripts/browser-fix-retry-variant-scene-span.mjs`：补上逗号、空格、斜杠列出句和「当事人询问委托进度时，接待律师要用助手查出…」。

本次列出句（各接对应变体合格后半段），判定与浏览器均为不能掌握（进行中）：
- 变体 A「当事人询问委托进度，接待律师，要用助手查出进度。」
- 变体 A「当事人询问委托进度 接待律师 要用助手查出进度。」
- 变体 A「当事人询问委托进度/接待律师/要用助手查出进度。」
- 变体 B「当事人重复追问，接待律师，要得到说明。」

继续能掌握：
- progressGood；「当事人询问委托进度时，接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「接待律师在当事人询问委托进度时。」（后四句加变体 A 合格后半段）
- followupGood；「当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。」；「当事人重复追问。接待律师要得到接上前次内容的说明。」；「当事人重复追问；接待律师要得到接上前次内容的说明。」（后三句加变体 B 合格后半段）
- 1-06 正题合格作文、「验证办法看检索结果」

继续不能掌握：本次点名第 1 至第 5 句、上次点名五句、更早四句塞词、句号和分号顿号冒号隔开的列出句、照搬正题导出咨询记录（两道变体）、「验证办法查看天气不错检索结果」。

自动化：`npm test` → 13 files / 224 tests passed。`/project/app/test-output.txt`。
构建：`dist/assets/index-CW2BXtKe.js`；本机预览 http://127.0.0.1:5173/ 返回该文件。

浏览器 `/project/app/browser-fix-retry-variant-scene-span-output.txt`：PASS true，CONSOLE_ERRORS NONE。
- 变体 B：B1–B4、B_PUNCT1–3、B_SEP1（逗号列出）→ 进行中；B_NO_同一位、B_GOOD、B_PERIOD、B_SEMI → 已掌握
- 变体 A：A5、A_LEAK1–6、A_PUNCT1–3、A_SEP1–3（逗号、空格、斜杠列出）→ 进行中；A_TWO、A_LAWYER_ONLY、A_GOOD、A_WHEN、A_COMMA_GOOD → 已掌握
截图：
- /project/app/screenshot-fix-scene-span-a-sep1.png … a-sep3.png
- /project/app/screenshot-fix-scene-span-b-sep1.png
- /project/app/screenshot-fix-scene-span-a-comma-good.png
- 其余沿用 screenshot-fix-scene-span-*.png

回归：retry-variants、fix-retry-variant-writing、fix-retry-variant-followup-scene、purpose-stuffing、repeated-denial、bare-denial、connector、topic-word、b4-goal-fragments、playtest-fixes-handling、p5-hint3-handling 第一次运行退出码均为 0，结果与上次一致。本次 P-5 没有出现存储重置失败。

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。


## 1-06 变体场景分句改为「非汉字、字母、数字即边界」（scene-span 第五次）

问题：分句只按列出的几个符号切，破折号、竖线、括号、间隔号等仍把列出的片段留在同一分句，仍算写出场景。

改动（只改 `/project/app/`）：
- `src/engine/writing.ts`：`essaySceneClauses` 的切分由符号名单 `/[。！？；;、：:.，,\/\s]+/` 改为 `/[^\p{Script=Han}\p{L}\p{N}]+/u`。凡不是汉字、字母或数字的字符都分句。分句判断逻辑不变：单独列出的「接待律师」不能和另一分句的动作或「要得到说明」拼成场景。没有加拒绝名单。
- `tests/retry-variants.test.ts`：新增「scene clauses split on any non Han/letter/digit char; dash, bar, bracket lists cannot master」，覆盖 — – - ｜ | （ ） · • ~ ～ _ + * 在两道变体上的列出句。
- `scripts/browser-fix-retry-variant-scene-span.mjs`：补上两道变体的 —、｜、（ 列出句。

列出句（各接对应变体合格后半段）：判定上，上述 14 个符号在变体 A「当事人询问委托进度X接待律师X要用助手查出进度。」和变体 B「当事人重复追问X接待律师X要得到说明。」都不能掌握。浏览器核对 —、｜、（ 在两道变体上都停在「进行中」。

继续能掌握：
- progressGood；「当事人询问委托进度时，接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「接待律师要用助手查出这份委托现在的进度再告诉当事人。」；「接待律师在当事人询问委托进度时。」（后四句加变体 A 合格后半段）
- followupGood；「当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。」；「当事人重复追问。接待律师要得到接上前次内容的说明。」；「当事人重复追问；接待律师要得到接上前次内容的说明。」（后三句加变体 B 合格后半段）
- 1-06 正题合格作文、「验证办法看检索结果」

继续不能掌握：本次点名第 1 至第 5 句、上次点名五句、更早四句塞词、已拒绝的列出句（句号、分号、顿号、冒号、逗号、空格、斜杠）、照搬正题导出咨询记录（两道变体）、「验证办法查看天气不错检索结果」。

自动化：`npm test` → 13 files / 225 tests passed。`/project/app/test-output.txt`。
构建：`dist/assets/index-BN53cWkW.js`；本机预览 http://127.0.0.1:5173/ 返回该文件。

浏览器 `/project/app/browser-fix-retry-variant-scene-span-output.txt`：PASS true，CONSOLE_ERRORS NONE。
- 变体 A：A5、A_LEAK1–6、A_PUNCT1–3、A_SEP1–3、A_SYM1–3（—、｜、（）→ 进行中；A_TWO、A_LAWYER_ONLY、A_GOOD、A_WHEN、A_COMMA_GOOD → 已掌握
- 变体 B：B1–B4、B_PUNCT1–3、B_SEP1、B_SYM1–3（—、｜、（）→ 进行中；B_NO_同一位、B_GOOD、B_PERIOD、B_SEMI → 已掌握
截图：
- /project/app/screenshot-fix-scene-span-a-sym1.png … a-sym3.png
- /project/app/screenshot-fix-scene-span-b-sym1.png … b-sym3.png
- 其余沿用 screenshot-fix-scene-span-*.png

回归：retry-variants、fix-retry-variant-writing、fix-retry-variant-followup-scene、purpose-stuffing、repeated-denial、bare-denial、connector、topic-word、b4-goal-fragments、playtest-fixes-handling、p5-hint3-handling 第一次运行退出码均为 0，结果与上次一致。

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。

## 1-06 变体场景：并列连词或「的」把「接待律师」单独列出（scene-span 第六次）

问题：分句已按非汉字、字母、数字切开，破折号、竖线、括号等列出句不能掌握。但汉字连词不会切开分句。「当事人询问委托进度和接待律师和要用助手查出进度。」「当事人重复追问和接待律师和要得到说明。」以及用「的」隔开的同样列出句，仍能掌握。原因是接待律师和后面的动作之间允许隔着任意字，单独列出的「接待律师」被拼到后面的动作上。

改动（只改 `/project/app/`）：
- `src/engine/writing.ts`：接待律师和后面的动作或情况之间，如果这段间隔以「和」「与」「及」「以及」「还有」「或」「或者」或「的」收尾，不算同一处写出谁和场景。「接待律师和助理要用」这类并列主语仍算连上。没有加整句拒绝名单，也不要求「同一位」。
- `tests/retry-variants.test.ts`：新增「listed 接待律师 joined by conjunction or 的 cannot master; coordinated subjects still can」。
- `scripts/browser-fix-retry-variant-scene-span.mjs`：补上两道变体用「和」「以及」「的」隔开的列出句，以及并列主语合格句。

自动化：`npm test` → 13 files / 226 tests passed。`/project/app/test-output.txt`。
构建：`dist/assets/index-D9VJrJsg.js`；本机预览 http://127.0.0.1:5173/ 返回该文件。

浏览器 `/project/app/browser-fix-retry-variant-scene-span-output.txt`：PASS true，CONSOLE_ERRORS NONE。
- 本次点名第 1 至第 5 句停在进行中。
- 用「和」「以及」「的」隔开并把「接待律师」单独列出的句子，两道变体都停在进行中。
- 破折号、竖线、括号列出句仍停在进行中。
- 两道变体合格作文、无「同一位」的合格句、并列主语「接待律师和助理要用助手查出这份委托现在的进度。」、「当事人重复追问和接待律师要得到接上前次内容的说明。」为已掌握。

截图：
- /project/app/screenshot-fix-scene-span-a-conj1.png … a-conj3.png
- /project/app/screenshot-fix-scene-span-b-conj1.png … b-conj3.png
- /project/app/screenshot-fix-scene-span-a-coord-good.png
- /project/app/screenshot-fix-scene-span-b-coord-good.png

回归：retry-variants、fix-retry-variant-writing、fix-retry-variant-followup-scene、purpose-stuffing、repeated-denial、bare-denial、connector、topic-word、b4-goal-fragments、playtest-fixes-handling、p5-hint3-handling 退出码均为 0。第一次进入仍是正题，未掌握后重试进入变体。两组变体 B 目标片段复习和重试仍拒绝，此前合格的变体 B 仍完成复习并掌握重试。P-4 至 P-8 未见改坏。

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。

## 1-06 变体 B 场景：当事人重复追问和接上前面说明的回复须在同一处（followup-role）

问题：专家打回 scene-span 第 1 项。变体 B 上，「当事人重复追问」在一个分句，另一分句只写「接待律师在当事人」「接待律师面对当事人」「接待律师要回复」「接待律师要说明」，仍被拼成场景并掌握。

改动（只改 `/project/app/`）：
- `src/engine/writing.ts`：变体 B 的场景须在同一处写出当事人重复追问，以及接待律师要得到或给出接上前面说明的回复。同一处是同一个分句，或相邻分句：一边写出当事人重复追问，另一边由接待律师写出要得到或给出接上前次、前面、此前内容的说明或回复；或者前一分句已把接待律师和当事人重复追问写在一起，下一分句接着写要得到接上前次内容的说明。只写「在当事人」「面对当事人」「要回复」「要说明」不算。没有加整句拒绝名单，也不要求「同一位」。未改变体 A 的场景判定。
- `tests/retry-variants.test.ts`：新增「followup scene needs party repeating and a connected reply in one place」，覆盖点名五句、邻近分隔和语序，以及合格变体、照搬正题、正题合格与天气验证。
- `scripts/browser-fix-retry-variant-followup-role.mjs`：在变体 B 尚未掌握时提交点名五句和邻近写法，再另起一轮提交合格句。

自动化：`npm test` → 13 files / 227 tests passed。`/project/app/test-output.txt`。
构建：`dist/assets/index-B_-kS4Qc.js`；本机预览 http://127.0.0.1:5173/ 返回该文件。

浏览器 `/project/app/browser-fix-retry-variant-followup-role-output.txt`：PASS true，CONSOLE_ERRORS NONE。
- 点名五句在变体 B「当事人重复追问时的说明」上停在进行中，反馈「作文没有写出谁和场景」。
- 邻近写法（分号、和、倒装、要得到说明、在当事人重复追问时要回复、只写接待律师在当事人重复追问时）停在进行中。
- 合格变体 B、无「同一位」合格句、句号和分号后接「接待律师要得到接上前次内容的说明」、「接待律师在当事人重复追问同一件事时，要给出接上前次内容的说明。」为已掌握。
- 上次 scene-span 点名句、列出句、变体 A 合格句保持原结果。

截图：
- /project/app/screenshot-fix-followup-role-named1.png … named5.png
- /project/app/screenshot-fix-followup-role-near1.png … near6.png
- /project/app/screenshot-fix-followup-role-role_good_face.png
- /project/app/screenshot-fix-followup-role-role_good_comma.png
- /project/app/screenshot-fix-followup-role-role_good_reply.png

回归日志：`/project/app/regression-followup-role/`。retry-variants、fix-retry-variant-writing、fix-retry-variant-followup-scene、scene-span、purpose-stuffing、repeated-denial、bare-denial、connector、playtest-fixes-handling 第一次退出码 0。topic-word、b4-goal-fragments 第一次因本地进度未清掉、按钮仍锁定而超时，重跑退出码 0。p5-hint3-handling 前两次同样超时，第三次退出码 0。重跑后的结果与上次一致：第一次进入仍是正题，未掌握后重试进入变体；两组变体 B 目标片段复习和重试仍拒绝，此前合格的变体 B 仍完成复习并掌握重试；P-5 已掌握保持已掌握，未掌握保持进行中，信任不变。

未改 rewriteJudge.ts。未部署公网。仍待复核。不称为阶段 1 完成。

## 试玩复核 R-1 至 R-4 修复（2026-12-20，Asia/Shanghai）

依据：`/workspace/project/handoffs/stage1-fix-playtest-r1-r4.md`、`/workspace/project/qa/stage1-playtest-recheck-followup-role.md`。只改了 `/workspace/project/app/`。

### 改动
- **R-1** `src/engine/rewriteJudge.ts`：1-01 变体 A 的「在什么情况下」不再要求剥掉关键词后 `rest.length === 0`。仍要求写出「当事人交来/送来/提交/交给…材料」，且不以「时」开头；剥掉交接短语、时间词、角色词和新增的合理补充情境用词表 `SCENE_EXTRA_A`（整理好、接着看、主办律师要接着看一类、这些、需要、收到等，不含「一下」）后必须没有剩余。因此「当事人交来材料、主办律师要接着看时」「接待律师要把当事人交来的案件材料整理好，交给主办律师接着看时」「当事人交来案件材料之后，主办律师要接着查看这些材料时」「当事人交来材料时」通过；关键词壳子、塞测试词/天气词/乱码/「一下」、照抄正题导出场景仍拒绝。复习回合共用同一判定。
- **R-2** `src/content/slice.json`：1-01 正题四个 placeholder 改为中性提示「写具体角色，不要只写“用户”」「写清这件事在什么场景下发生」「写清对方要完成的具体事项」「写一条别人能抽查的完成标准」。
- **R-3** `src/main.ts`：1-03、1-06、1-12 在变体重试上掌握时记录 `draft.masteredOnRetry = true`；已掌握且在变体重试上通过时，`activeRetryVariant` 继续返回通过的那道变体。标题显示「1-0x 已掌握 · 通过变体：<变体名>」，提示写明「这一关是在变体重试「…」上通过的。下面的题面和输入框都是这道变体的内容。」刷新、切走再切回保持一致。在正题上直接掌握的关卡仍显示正题。1-01 的变体重试页和「1-01 已掌握。」提示未改。旧存档没有 `masteredOnRetry` 时，用 `lastOk === true` 兜底判断。
- **R-4** `src/engine/writing.ts`：1-06 变体 B 场景仍不通过，只改反馈文案。同一分句或相邻分句里已写出当事人重复追问，并且接待律师要回复/说明（或「接待律师」单独列出后接「要说明」），但没写接上前次内容时，提示改为「场景里已写出当事人重复追问和接待律师，但还缺少「回复或说明要接上前次内容」：请写明接待律师要得到或给出接上前次内容的说明或回复，例如「当事人重复追问时，接待律师要得到接上前次内容的说明」」。「接待律师在当事人」「面对当事人」等仍提示「作文没有写出谁和场景」。

### 测试
- 新增 `tests/playtest-r1-r4.test.ts`（R-1 通过与拒绝、R-2 placeholder 与照抄不通过、R-4 文案与仍未掌握、合格句仍掌握）。
- `tests/rewrite.test.ts`：原「accepts the placeholder examples」改名为说明旧示例曾能通过。`tests/retry-variants.test.ts`：只把「要回复/要说明/要得到说明」这一子类的旧文案断言改成新文案，未掌握断言不变。
- `npx vitest run --reporter=verbose`：14 个文件、281 个测试全部通过（补修单独「当事人交来材料」拒绝后）。输出：`/workspace/project/app/test-output.txt`。

### 构建与预览
- `npm run build` 成功，输出 `/workspace/project/app/build-output-r1-r4.txt`。新构建脚本：`assets/index-6C8GoQmL.js`。
- 本机预览 `http://127.0.0.1:5173/`（只监听 127.0.0.1，进程目录 `/workspace/project/app`，服务 `dist`）返回 `./assets/index-6C8GoQmL.js`。

### 浏览器验证
- 脚本：`/workspace/project/app/scripts/browser-fix-playtest-r1-r4.mjs`（Playwright + 本机 Chrome）。输出：`/workspace/project/app/browser-fix-playtest-r1-r4-output.txt`，110 项检查全部 PASS，FAILED_CHECKS 0。
- 覆盖：R-1 四句通过、单独「当事人交来材料」「当事人交来案件材料」「接待律师，当事人交来材料」「当事人送来材料」及其他关键词壳子仍拒绝、原合格变体 A 仍通过；R-2 placeholder 文本与照抄被拒；R-3 1-03、1-06、1-12 变体掌握后、刷新后、切走再切回后标题与题面对应变体答案，正题直接掌握仍显示正题，1-01 变体 B 重试掌握后仍显示变体页；R-4 两句「要回复」「要说明」及邻近写法仍未掌握并显示新提示，另外 3 句点名句仍未掌握并保留原文案，不含「同一位」的合格句仍掌握；P-1 至 P-8、B4 复习与 1-01 重试。
- 截图：`/workspace/project/app/screenshot-fix-r1-r4-*.png`（r1-scene1-mastered、r1-scene2-mastered、r1-keyword-shell-rejected、r2-placeholders、r2-copied-placeholders-rejected、r3-103-variant-mastered、r3-103-after-return、r3-106-variant-mastered、r3-106-after-return、r3-112-variant-mastered、r3-112-after-return、r4-yaohuifu-specific-hint、r4-yaoshuoming-specific-hint、r4-good-without-same-mastered、p1-test-rejected、p3-p4-feedback、p5-hint3-not-mastered、p6-375、b4-retry-good-mastered）。
- 既有回归脚本日志：`/workspace/project/app/regression-r1-r4/`。旧脚本把截图写到已不存在的 `/project/app/`，运行时改写到 `/workspace/r1r4/legacy-out/`，并用本机 Chrome；脚本本身未改。25 个脚本退出码 0，结果与此前记录一致。

### 留意
- 控制台只有 `favicon.ico` 404，与本次改动无关。
- 旧脚本 `scripts/browser-b1-b4.mjs` 里硬编码填入旧 placeholder 答案文本，仍输出 `B1_PLACEHOLDER_MASTERED true`。这是旧答案本身合格，不是界面 placeholder；界面上现在的 placeholder 照抄不能通过。
- R-1 的补充情境用词是白名单：写出了当事人交来材料，但补充部分用了白名单以外的词（例如「当事人交来材料，律师很忙时」）仍会被判为没写出场景。
- 补修（2026-12-20 19:53 后，Asia/Shanghai）：按交接第 17 行，单独「当事人交来材料」这类没有情境时间表达的裸词壳子必须拒绝。此前它在修改前就能通过，因为通用情境判断 `CIRCUMSTANCE` 里的「当」会匹配「当事人」二字。现在 1-01 变体 A 的场景另外要求出现「时 / 后 / 之后 / 的时候 / 期间 / 情况下 / 之前 / 以前」等时间表达，「当事人」里的「当」不算（`SCENE_TIME_A`）。单元测试和浏览器脚本都已验证单独「当事人交来材料」被拒绝，四句要求通过的场景仍通过。现有测试和脚本里的合格变体 A 场景都是「当事人交来材料之后」，没有依赖单独「当事人交来材料」通过的用例。
- 补修后重新验证：`npx vitest run` 14 个文件、281 个测试全部通过；`npm run build` 生成 `assets/index-6C8GoQmL.js`；预览返回同一脚本；浏览器脚本 110 项全部通过。既有回归脚本重跑时，`browser-b4-leftover` 和 `browser-b4-padded` 第一次因等待复习输入框超时，重跑后退出码 0，结果与此前一致。

仍待复核。不要称为阶段 1 完成。未部署公网。
