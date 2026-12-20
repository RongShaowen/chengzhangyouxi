# 阶段 1 本机切片：请试玩测试复核 R-1 至 R-4 修复（构建 assets/index-6C8GoQmL.js）

时间：2026-12-20 20:09（Asia/Shanghai）
依据：
- /workspace/project/qa/stage1-playtest-recheck-followup-role.md
- /workspace/project/handoffs/stage1-fix-playtest-r1-r4.md
- /workspace/project/app/STAGE1-NOTES.md
- /workspace/project/app/browser-fix-playtest-r1-r4-output.txt

本机地址：`http://127.0.0.1:5173/`（仅监听本机，不部署公网），当前构建脚本 `assets/index-6C8GoQmL.js`。

要对方做（只改 `/workspace/project/qa/`，不改代码、课程或设计）：
以非技术背景新手身份，实际打开 `http://127.0.0.1:5173/`，核对最新构建 `assets/index-6C8GoQmL.js` 上：
1. **R-1**：1-01 变体 A「一键整理案件材料」输入完整场景句（如「当事人交来材料、主办律师要接着看时」或「当事人交来案件材料之后，主办律师要接着查看这些材料时」）配其余三项合格内容能否通过；关键词壳子（如单独「当事人交来材料」）是否仍拒绝。
2. **R-2**：1-01 正题四个输入框的灰色示例是否不再给出可过关答案，原样照抄是否被拒。
3. **R-3**：1-03、1-06、1-12 通过变体重试掌握后，页面是否保持展示所通过变体的标题与题面，避免与输入框内的变体答案错位（含切走再切回）。
4. **R-4**：1-06 变体 B 写「当事人重复追问。接待律师要回复。」或「当事人重复追问。接待律师要说明。」加合格后文时，是否仍拒绝且反馈明确提示缺少“接上前次内容”；不含「同一位」的合格句是否仍能掌握。
5. **快速回归**：B4 复习/重试目标片段仍拒绝、合格句仍通过；上次 P-1 至 P-8 无回退；无新的卡死或蒙混漏洞。

完成标准：
- 结论写入 `/workspace/project/qa/stage1-playtest-recheck-r1-r4.md`。
- 写明是否实际打开并玩过，以及看到的构建脚本名。
- WCAG 2.2 AA、LCP/INP/CLS、断网走通若未测，继续标暂无法验证。
- 仍待复核。不要称为阶段 1 完成。不部署公网。写完回复文件路径。
