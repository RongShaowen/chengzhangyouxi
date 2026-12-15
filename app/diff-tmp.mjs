import fs from "node:fs";
import path from "node:path";
import * as oldM from "/tmp/old-writing.mjs";
import * as newM from "/tmp/new-writing.mjs";

const appDir = "/workspace/chengzhangyouxi-go5ktd6f/app";

// 1. 收测试与内容里的所有字符串字面量，当语料
const corpus = new Set();
function add(s) {
  if (typeof s === "string" && s.trim()) corpus.add(s);
}
for (const f of fs.readdirSync(path.join(appDir, "tests"))) {
  if (!f.endsWith(".ts")) continue;
  const src = fs.readFileSync(path.join(appDir, "tests", f), "utf8");
  for (const m of src.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) add(JSON.parse('"' + m[1] + '"'));
  for (const m of src.matchAll(/`([^`]*)`/g)) add(m[1]);
}
const content = JSON.parse(fs.readFileSync(path.join(appDir, "src/content/slice.json"), "utf8"));
function walk(node) {
  if (typeof node === "string") return add(node);
  if (Array.isArray(node)) return node.forEach(walk);
  if (node && typeof node === "object") return Object.values(node).forEach(walk);
}
walk(content);

// 2. 组合生成：用测试里的片段拼出更多句子（分隔符矩阵 + 语序）
const heads = [
  "当事人重复追问。接待律师在当事人。",
  "当事人重复追问；接待律师面对当事人。",
  "当事人询问委托进度。接待律师。",
  "接待律师和助理要用助手查出这份委托现在的进度。",
  "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。",
  "接待律师在当事人询问委托进度时。",
  "当事人重复追问。接待律师要得到接上前次内容的说明。",
  "接待律师面对同一位当事人重复追问同一件事时，要得到接上前次内容的说明。",
  "接待律师 重复追问。当事人重复追问。",
  "当事人询问委托进度，接待律师，要用助手查出进度。",
];
const tails = [
  "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。",
  "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。",
  "抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。",
  "抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果",
];
const seps = ["", "和", "以及", "的", "，", "；", "、", "。", "  ", "/", "—", "（", "）"];
const mid = ["", "今天天气不错", "不能", "无法", "没有说明结果", "而且不能", "只是点击"];
for (const h of heads) for (const t of tails) {
  add(h + t);
  for (const s of seps) add(h + s + t);
}
for (const h of heads) for (const m of mid) add(h + m + "。" + tails[0]);
for (const m of mid) add("不能证明所有律所都要按钮，" + m + "，因为三行只来自两家律所。");
const limBases = [
  "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
  "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
  "不能证明所有律所都要按钮，因为三行只来自两家律所。",
  "不能证明所有律所都要下载案件材料的按钮。",
  "不能证明所有律所都要按钮，没有说明律所要做什么，因为三行只来自两家律所",
];
for (const b of limBases) {
  add(b);
  for (const m of mid) add(b + m);
  for (const s of seps) add(b + s + "这只是上上周的点击导出");
}

// 3. 逐条比较
const diffs = [];
function cmp(label, oldVal, newVal, input) {
  const a = JSON.stringify(oldVal);
  const b = JSON.stringify(newVal);
  if (a !== b) diffs.push({ label, input, old: a, new: b });
}
const texts = [...corpus];
let checks = 0;
for (const text of texts) {
  for (const topic of ["export_button", "download_button"]) {
    cmp("limitation:" + topic, oldM.limitationCoversQuestion(text, { topic }), newM.limitationCoversQuestion(text, { topic }), text);
    cmp("limitation-default", oldM.limitationCoversQuestion(text), newM.limitationCoversQuestion(text), text);
    checks += 2;
  }
  for (const topic of ["export", "progress", "followup"]) {
    cmp("essay:" + topic, oldM.essayCoversRequirement(text, topic), newM.essayCoversRequirement(text, topic), text);
    cmp("essay-default", oldM.essayCoversRequirement(text), newM.essayCoversRequirement(text), text);
    checks += 2;
  }
}
// writingMastery 也对比
const scoreSets = [
  { ids: ["cannot_prove", "scope"], evidence: "see" },
  { ids: ["audience", "done", "hypothesis", "no_fact"], evidence: "see" },
];
for (const text of texts.slice(0, 400)) {
  for (const set of scoreSets) {
    const input = {
      essay: text,
      rubricIds: set.ids,
      scores: set.ids.map((id) => ({ id, score: 4, evidence: text.slice(0, 20) })),
      contentProblems: set.ids[0] === "scope" ? oldM.limitationCoversQuestion(text) : oldM.essayCoversRequirement(text),
    };
    const o = oldM.writingMastery(input);
    const nInput = { ...input, contentProblems: set.ids[0] === "scope" ? newM.limitationCoversQuestion(text) : newM.essayCoversRequirement(text) };
    const n = newM.writingMastery(nInput);
    cmp("mastery", o, n, text);
    checks++;
  }
}
console.log("CORPUS", texts.length, "CHECKS", checks, "DIFFS", diffs.length);
for (const d of diffs.slice(0, 12)) console.log(JSON.stringify(d, null, 1).slice(0, 900));
