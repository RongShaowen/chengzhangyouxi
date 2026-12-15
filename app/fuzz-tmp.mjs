import * as oldM from "/tmp/old-writing.mjs";
import * as newM from "/tmp/new-writing.mjs";

// 确定性伪随机，保证可复现
let seed = 20261216;
function rnd() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}
function pick(arr) {
  return arr[Math.floor(rnd() * arr.length)];
}

const tokens = [
  "当事人", "接待律师", "助理", "律师", "主办律师",
  "重复追问", "反复追问", "询问委托进度", "问进度", "要得到", "要给出", "要说明", "要回复",
  "接上前次内容的说明", "接上前面说明", "此前已说明的内容", "当前仍缺的事项",
  "用助手查出", "查出", "告诉当事人", "进度", "咨询记录", "导出咨询记录", "交给主办律师核对",
  "今天天气不错", "随便写一句", "测试", "没有说明结果", "无法", "不能", "不能证明", "所有律所都要按钮",
  "抽查", "假设", "验证办法", "完成标准", "一组重复追问", "回复指出", "检索结果", "查看这些会话",
  "只说明这一周有点击导出咨询记录的事件", "三行只来自两家律所", "没有说明提出按钮的律所要拿导出结果做什么",
];
const seps = ["", "，", "。", "；", "、", "和", "以及", "的", " ", "/", "—", "（", "）", "："];

const diffs = [];
let checks = 0;
for (let i = 0; i < 20000; i++) {
  const n = 3 + Math.floor(rnd() * 10);
  let text = "";
  for (let j = 0; j < n; j++) text += (j ? pick(seps) : "") + pick(tokens);
  for (const topic of ["export", "progress", "followup"]) {
    const a = JSON.stringify(oldM.essayCoversRequirement(text, topic));
    const b = JSON.stringify(newM.essayCoversRequirement(text, topic));
    checks++;
    if (a !== b) diffs.push({ kind: "essay:" + topic, text, old: a, new: b });
  }
  for (const topic of ["export_button", "download_button"]) {
    const a = JSON.stringify(oldM.limitationCoversQuestion(text, { topic }));
    const b = JSON.stringify(newM.limitationCoversQuestion(text, { topic }));
    checks++;
    if (a !== b) diffs.push({ kind: "limitation:" + topic, text, old: a, new: b });
  }
  if (diffs.length > 20) break;
}
console.log("RANDOM_CHECKS", checks, "DIFFS", diffs.length);
for (const d of diffs.slice(0, 8)) console.log(JSON.stringify(d, null, 1));
