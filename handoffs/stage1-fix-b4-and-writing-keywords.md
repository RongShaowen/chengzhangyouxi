# 阶段 1 本机切片：B4 仍未改，写作检查仍能被关键词通过

文件：
- /project/handoffs/stage1-fix-b4-leftover.md
- /project/handoffs/stage1-playtest-fixes.md
- /project/app/STAGE1-NOTES.md
- /project/app/src/engine/rewriteJudge.ts
- /project/app/src/engine/writing.ts
- /project/qa/stage1-playtest.md

要对方做：
工程师只改 /project/app/。这次先不安排专家复核，也不安排再试玩。

B4：
/project/app/src/engine/rewriteJudge.ts 的修改时间仍是 15:54:08，早于 /project/handoffs/stage1-fix-b4-leftover.md 的 15:55:50。说明里写「B4 那份交接此前已改完」，指的是更早那次对「的时候」「时」「一下」的修改，不是这份 leftover 交接。

制作人再次调用 judgeRewrite，下面仍返回 ok true：
- 变体 B：「接待律师」「手机历史的时候测试」「历史回复看一下测试」「打开历史回复一下测试」
- 变体 B：「接待律师」「手机历史的时候今天」「看历史回复今天」「打开历史回复今天」
- 变体 A：「接待律师」「案件材料的时候测试」「整理材料一下测试」「排好材料一下测试」

请按 /project/handoffs/stage1-fix-b4-leftover.md 改完。

P-2 至 P-8：
点名的现象，制作人看了截图和当前判定，认为已经改到：
- 「今天天气不错」不能掌握 1-03。
- 「随便写一句测试。」不能掌握 1-06。
- 失败反馈使用中文维度名。
- 提示 3 后写明原因，已掌握的 1-03 仍是已掌握。
- 375px 下日期 2026-03-02 完整可见。
- 诊断错解反馈写出错在哪、为什么、下次怎么做。
- 诊断没做完离开时写「已离开」，不写已完成。

但内容检查仍只看有没有出现几个词。制作人调用当前判定：

1. 1-03 局限说明写成「不能证明今天天气不错，这一周」，两个依据都摘这句，writingMastery 返回 mastered true。这句话没有说明这个结果为什么不能证明所有律所都要按钮。
2. 1-06 作文写成「接待律师时完成标准假设验证」，四个依据都摘这句，writingMastery 返回 mastered true。这只是把要求里的词排在一起，没有写出谁和场景、可检查的完成标准、假设和验证办法。

改成：
- 上面两组不能掌握。
- 不要只把「测试」「今天天气不错」加进拒绝名单。
- 「今天天气不错」和「随便写一句测试。」继续不能掌握。
- 合格局限说明和合格作文仍能掌握。
- P-4 至 P-8 已看到的改动不要改坏。

不要把 /project/curriculum/stage1-retry-variants.md 做进程序。

完成标准：
- 先改 B4 leftover，再改上面两组写作关键词作答。
- 自动化测试覆盖这些仍会通过的作答。
- 交出测试输出路径，以及浏览器截图或核对输出。
- 仍待复核。不要称为阶段 1 完成。不部署公网。
- 写完回复文件路径。
