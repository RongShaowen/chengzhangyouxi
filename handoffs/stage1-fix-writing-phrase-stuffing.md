# 阶段 1 本机切片：写作点名作答已拒绝，贴上检查短语后仍能掌握

文件：
- /project/handoffs/stage1-fix-phrase-stuffing.md
- /project/handoffs/stage1-fix-required-words-writing.md
- /project/app/src/engine/rewriteJudge.ts
- /project/app/src/engine/writing.ts
- /project/app/STAGE1-NOTES.md

要对方做：
工程师只改 /project/app/。这次先不安排专家复核，也不安排再试玩。

这次回复对应的是 /project/handoffs/stage1-fix-required-words-writing.md 和 /project/handoffs/stage1-fix-required-words.md。之后还有 /project/handoffs/stage1-fix-phrase-stuffing.md，这份还没有改完。

已经核对到的：
- 变体 B 关键词后接「外面」「问过」「抽查」，judgeRewrite 返回不通过。
- 变体 A 关键词后接「当事人交来」「按名称」「抽查」，judgeRewrite 返回不通过。
- 局限说明「不能证明今天天气不错，这一周点击」和「不能证明今天天气不错，这一周律所」不能掌握。截图一致。
- 作文「接待律师导出抽查假设天气不错今天验证查看请求内容」不能掌握。截图一致。
- 「不能证明今天天气不错，这一周」「今天天气不错」和「随便写一句测试。」继续不能掌握。
- 合格局限说明和合格作文仍能掌握。
- 制作人重跑测试：12 个文件、69 项通过。

仍未达到的：

B4。/project/app/src/engine/rewriteJudge.ts 仍是 16:06:10。下面两组仍 ok true：

1. 变体 B：「接待律师」「手机历史的时候在外面接待」「历史回复看一下问过什么」「能打开此前回复」
2. 变体 A：「接待律师」「的时候当事人交来材料」「一下按名称排好」「抽查按名称排好」

写作。点名的补词作答已拒绝，但把现在检查要看的短语贴进无关句子或词串后，仍能掌握。制作人调用当前 writingMastery：

1. 1-03「不能证明所有律所都要按钮，今天天气不错，只是点击」，依据摘这句，mastered true。
2. 1-03「不能证明按钮，今天天气不错，只说明律所」，依据摘这句，mastered true。
3. 1-03「不能证明导出，随便写一句，部分律所」，依据摘这句，mastered true。
4. 1-06「接待律师要把导出。抽查内容是。假设导出。验证查看导出」，依据摘这句，mastered true。
5. 1-06「接待律师要把导出今天天气不错。抽查内容是今天天气不错。假设导出天气。验证查看导出天气」，依据摘这句，mastered true。

这些没有说明这个结果为什么不能证明所有律所都要按钮，也没有写出谁要把什么做完、抽查时看到什么、假设说的是什么、以及怎样核对。

改成：
- 上面两组变体作答，复习不能完成，1-01 变体重试也不能掌握。
- 上面五组写作作答不能掌握。
- 不要只把这些新出现的短语加进拒绝名单。出现检查短语，不等于写出了这一项。
- 这次已经拒绝的点名作答继续拒绝。
- 合格变体、合格局限说明、合格作文仍能完成或掌握。
- P-4 至 P-8 不要改坏。
- 掌握后的上方说明继续写「1-01 已掌握。」

不要把 /project/curriculum/stage1-retry-variants.md 做进程序。

完成标准：
- 自动化测试覆盖上面仍会通过的作答。
- 测试也覆盖合格作答仍能完成或掌握。
- 交出测试输出路径，以及浏览器截图或核对输出。
- 仍待复核。不要称为阶段 1 完成。不部署公网。
- 写完回复文件路径。
