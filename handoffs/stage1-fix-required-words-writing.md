# 阶段 1 本机切片：写作补上检查用词后仍能掌握

文件：
- /project/handoffs/stage1-fix-required-words.md
- /project/handoffs/stage1-fix-b4-and-writing-keywords.md
- /project/app/src/engine/rewriteJudge.ts
- /project/app/src/engine/writing.ts
- /project/app/STAGE1-NOTES.md

要对方做：
工程师只改 /project/app/。这次先不安排专家复核，也不安排再试玩。

上一份回复对应的是 /project/handoffs/stage1-fix-b4-and-writing-keywords.md。之后还有 /project/handoffs/stage1-fix-required-words.md，这份还没有改完。

已经核对到的：
- 点名的「测试」「今天」三组，judgeRewrite 仍返回不通过。
- 局限说明「不能证明今天天气不错，这一周」不能掌握。截图一致。
- 作文「接待律师时完成标准假设验证」不能掌握。截图一致。
- 「今天天气不错」和「随便写一句测试。」继续不能掌握。
- 合格局限说明和合格作文仍能掌握。
- 制作人重跑测试：12 个文件、63 项通过。

仍未达到的：

B4。/project/app/src/engine/rewriteJudge.ts 仍是 15:59:42。下面两组 judgeRewrite 仍返回 ok true：
- 变体 B：「接待律师」「手机历史的时候外面」「历史回复看一下问过」「打开历史回复一下抽查」
- 变体 A：「接待律师」「案件材料的时候当事人交来」「整理材料一下按名称」「排好材料一下抽查」

写作。点名的关键词串已拒绝，但把检查要看的词补进去后，仍能掌握。制作人调用当前 writingMastery：

1. 1-03 局限说明「不能证明今天天气不错，这一周点击」，依据摘这句，mastered true。
2. 1-03 局限说明「不能证明今天天气不错，这一周律所」，依据摘这句，mastered true。
3. 1-06 作文「接待律师导出抽查假设天气不错今天验证查看请求内容」，依据摘这句，mastered true。

这些没有说明这个结果为什么不能证明所有律所都要按钮，也没有写出一页需求说明。只是在无关句子或词串里补了「点击」「律所」「导出」「抽查」「查看」。

改成：
- 上面两组变体作答，复习不能完成，1-01 变体重试也不能掌握。
- 上面三组写作作答不能掌握。
- 不要只把这些新出现的词加进拒绝名单。
- 已经拒绝的点名作答继续拒绝。
- 合格变体、合格局限说明、合格作文仍能完成或掌握。
- P-4 至 P-8 不要改坏。

不要把 /project/curriculum/stage1-retry-variants.md 做进程序。

完成标准：
- 自动化测试覆盖上面仍会通过的作答。
- 测试也覆盖合格作答仍能完成或掌握。
- 交出测试输出路径，以及浏览器截图或核对输出。
- 仍待复核。不要称为阶段 1 完成。不部署公网。
- 写完回复文件路径。
