import { chromium } from "playwright";
import fs from "node:fs";

const OUT = "/workspace/project/app/";
const browser = await chromium.launch({ headless: true, executablePath: "/opt/google/chrome/chrome" });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text() + " @ " + (m.location()?.url || "")); });
page.on("response", (r) => { if (r.status() >= 400) errors.push("HTTP " + r.status() + " " + r.url()); });

const lines = [];
let fails = 0;
const log = (s) => { console.log(s); lines.push(s); };
const check = (name, cond, detail = "") => { if (!cond) fails++; log((cond ? "PASS " : "FAIL ") + name + (detail ? " :: " + detail : "")); };
const nav = async (re) => (await page.getByRole("button", { name: re }).first().innerText()).replace(/\s+/g, " ");
const body = async () => page.locator("body").innerText();
const h1 = async () => (await page.locator("h1").allInnerTexts()).join(" | ");
const feedback = async () => { const f = page.locator(".feedback").first(); return (await f.count()) ? (await f.innerText()).replace(/\s+/g, " ") : ""; };
const shot = (name) => page.screenshot({ path: OUT + "screenshot-fix-r1-r4-" + name + ".png", fullPage: true });
const wait = (ms) => page.waitForTimeout(ms);

async function fresh() {
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.evaluate(() => new Promise((res) => { const r = indexedDB.deleteDatabase("keyval-store"); r.onsuccess = () => res(); r.onerror = () => res(); r.onblocked = () => res(); }));
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await wait(200);
  await page.getByRole("button", { name: /先写成谁/ }).click();
  const handling = page.getByRole("button", { name: "先写成谁、场景、要完成什么和怎样算完成" });
  if (await handling.count()) await handling.click();
}
async function setState(mut) {
  await page.evaluate(async (src) => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open("keyval-store", 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const st = await new Promise((res, rej) => { const tx = db.transaction("keyval", "readonly"); const g = tx.objectStore("keyval").get("qinglan-pm-stage1-progress"); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
    (new Function("st", src))(st);
    await new Promise((res, rej) => { const tx = db.transaction("keyval", "readwrite"); tx.objectStore("keyval").put(st, "qinglan-pm-stage1-progress"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  }, mut);
  await page.reload({ waitUntil: "networkidle" });
}
async function fill101(values) {
  for (const [i, id] of ["who", "situation", "goal", "done"].entries()) await page.locator("#f-" + id).fill(values[i]);
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await wait(400);
}
async function fillRetry101(values) {
  for (const [i, id] of ["who", "situation", "goal", "done"].entries()) await page.locator("#r-" + id).fill(values[i]);
  await page.getByRole("button", { name: /提交变体重试/ }).click();
  await wait(400);
}
async function startRetry101(variant) {
  await fresh();
  for (const id of ["who", "situation", "goal", "done"]) await page.locator("#f-" + id).fill("aa");
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await wait(300);
  await page.getByRole("button", { name: /开始变体重试/ }).click();
  await wait(300);
  await setState('st.levels["1-01"].draft.retry.current = "' + variant + '";');
}
const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
const goodA = ["接待律师", "当事人交来材料之后", "把案件材料按名称排好，让主办律师接着看", "抽查这类请求时，材料按约定方式排好"];
async function master101Main() { await fill101(mainGood); }

await page.goto("http://127.0.0.1:5173/");
const asset = (await page.content()).match(/assets\/index-[^"]+\.js/)[0];
log("BUILD_ASSET " + asset);

// ---------------- R-2 ----------------
log("== R-2 1-01 正题 placeholder ==");
await fresh();
const ph = [];
for (const id of ["who", "situation", "goal", "done"]) ph.push(await page.locator("#f-" + id).getAttribute("placeholder"));
log("R2_PLACEHOLDERS " + JSON.stringify(ph));
check("R2 placeholders are neutral", ph.join("|") === ["写具体角色，不要只写“用户”", "写清这件事在什么场景下发生", "写清对方要完成的具体事项", "写一条别人能抽查的完成标准"].join("|"));
check("R2 placeholders no longer contain old answers", !/律所接待律师|上周咨询记录|约定范围内|收费说明|例如/.test(ph.join("|")));
await shot("r2-placeholders");
await fill101(ph);
check("R2 copying placeholders not mastered", !(await nav(/1-01/)).includes("已掌握"), await nav(/1-01/));
check("R2 1-03 still locked", await page.getByRole("button", { name: /1-03/ }).first().isDisabled());
log("R2_FEEDBACK " + JSON.stringify(await feedback()));
await shot("r2-copied-placeholders-rejected");
await fill101(mainGood);
check("R2 qualified main rewrite still mastered", (await nav(/1-01/)).includes("已掌握"), await nav(/1-01/));

// ---------------- R-1 ----------------
log("== R-1 1-01 变体 A 场景 ==");
const r1Pass = [
  "当事人交来材料、主办律师要接着看时",
  "接待律师要把当事人交来的案件材料整理好，交给主办律师接着看时",
  "当事人交来案件材料之后，主办律师要接着查看这些材料时",
  "当事人交来材料时",
];
for (const [i, s] of r1Pass.entries()) {
  await startRetry101("1-01-A");
  const title = await h1();
  await fillRetry101([goodA[0], s, goodA[2], goodA[3]]);
  const m = (await nav(/1-01/)).includes("已掌握");
  const b = await body();
  check("R1 pass 「" + s + "」", m && title.includes("一键整理案件材料"), title + " / " + (await nav(/1-01/)));
  if (m) check("R1 pass 「" + s + "」 shows 1-01 已掌握。", b.includes("1-01 已掌握。"));
  if (i === 0) await shot("r1-scene1-mastered");
  if (i === 1) await shot("r1-scene2-mastered");
}
const r1Fail = [
  "当事人交来材料", "当事人交来案件材料", "接待律师，当事人交来材料", "当事人送来材料",
  "整理案件材料", "一下", "时当事人交来材料", "的时候当事人交来材料", "案件材料的时候",
  "案件材料的时候测试", "案件材料的时候当事人交来", "今天天气不错当事人交来材料时",
  "当事人交来材料时测试", "当事人交来材料一下时", "当事人交来材料时下雨了",
  "要把上周咨询记录交给主办律师核对时",
];
await startRetry101("1-01-A");
for (const s of r1Fail) {
  await fillRetry101([goodA[0], s, goodA[2], goodA[3]]);
  const m = (await nav(/1-01/)).includes("已掌握");
  check("R1 reject 「" + s + "」", !m, (await feedback()).slice(0, 80));
}
await shot("r1-keyword-shell-rejected");
await fillRetry101(goodA);
check("R1 previously qualified variant A still mastered", (await nav(/1-01/)).includes("已掌握"));

// ---------------- helpers for 1-03/1-06/1-12 ----------------
const refSql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";
const goodLim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
async function fill103(sql, lim, ev1, ev2) {
  await page.locator("textarea.code").fill(sql);
  const areas = page.locator("main textarea");
  await areas.nth(1).fill(lim);
  await areas.nth(2).fill(ev1);
  await areas.nth(3).fill(ev2);
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await wait(900);
}
async function pass103Main() { await fill103(refSql, goodLim, "不能。这只说明这一周有点击导出咨询记录的事件", "三行只来自两家律所"); }
async function pass103Variant() {
  const isA = (await h1()).includes("换日期范围");
  const sql = isA
    ? "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-02-16' AND day <= '2026-02-22';"
    : "SELECT event_id, firm_id FROM events WHERE event_name = 'download_case_material' AND day >= '2026-03-09' AND day <= '2026-03-15';";
  const lim = isA
    ? "不能。这只说明上上周有点击导出咨询记录的事件。这四行来自 f2、f6、f8 三家律所，而且没有说明提出按钮的律所要拿导出结果做什么。"
    : "不能。这只说明这一周有点击下载案件材料的事件。这三行来自 f2、f4 两家律所，而且没有说明提出下载的律所要拿案件材料做什么。";
  await fill103(sql, lim, isA ? "不能。这只说明上上周有点击导出咨询记录的事件" : "不能。这只说明这一周有点击下载案件材料的事件", isA ? "这四行来自 f2、f6、f8 三家律所" : "这三行来自 f2、f4 两家律所");
  return { isA, sql };
}
async function fill106(essay, evs) {
  await page.locator("textarea.essay").fill(essay);
  const areas = page.locator("main textarea");
  const n = await areas.count();
  for (let i = 1; i < n; i++) await areas.nth(i).fill(evs[i - 1] ?? evs[evs.length - 1]);
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await wait(700);
}
const tailB = "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
const evB = ["当事人重复追问", "抽查一组重复追问，回复指出此前已说明的内容", "回复没有带上这次对话前面的内容", "查看这些重复追问的会话"];
async function pass106Variant() {
  const isA = (await h1()).includes("委托进度");
  if (isA) {
    await fill106("接待律师在当事人询问委托进度时，要用助手查出这份委托现在的进度再告诉当事人。抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。",
      ["接待律师在当事人询问委托进度时", "抽查一组进度询问，回复给出该委托当前的进度", "检索没有取到这份委托的进度记录", "查看这些失败会话的检索结果"]);
  } else {
    await fill106("当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB, evB);
  }
  return { isA };
}
function items112(isA) {
  return isA
    ? [
        { text: "评论写着：问委托进度，回复的是收费。", kind: "fact" },
        { text: "评论者说：我感觉这个助手不懂律所怎么接待当事人。", kind: "user_explain" },
        { text: "这条差评可能是因为检索没有取到进度说明。", kind: "our_guess" },
        { text: "同一周有 2 条评论提到答非所问。", kind: "fact" },
        { text: "", kind: "user_explain" },
      ]
    : [
        { text: "", kind: "fact" },
        { text: "委托进度询问被回答成收费标准", kind: "fact" },
        { text: "接待律师觉得助手不懂本所流程", kind: "user_explain" },
        { text: "标题里的答非所问可能来自检索偏差", kind: "our_guess" },
        { text: "上周工单标题 4 次出现材料缺失", kind: "fact" },
        { text: "律师说标题看不懂回复在讲什么", kind: "user_explain" },
      ];
}
async function pass112Variant() {
  const isA = (await body()).includes("应用商店");
  const code = "items = " + JSON.stringify(items112(isA), null, 4) + "\n\ndef organize_feedback(items):\n    result = []\n    for item in items:\n        row = {\n            \"text\": item[\"text\"],\n            \"fact\": \"\",\n            \"user_explain\": \"\",\n            \"our_guess\": \"\",\n            \"missing\": item[\"text\"] == \"\",\n        }\n        if item[\"text\"] != \"\" and item[\"kind\"] in (\"fact\", \"user_explain\", \"our_guess\"):\n            row[item[\"kind\"]] = item[\"text\"]\n        result.append(row)\n    return result\n\nresult = organize_feedback(items)\n";
  await page.locator("textarea.code").fill(code);
  await page.getByRole("button", { name: /运行并判定|运行并提交/ }).click();
  await wait(12000);
  return { isA, marker: isA ? "评论写着" : "委托进度询问被回答成收费标准" };
}
async function fail112Main() {
  await page.locator("textarea.code").fill("def organize_feedback(items):\n    result = []\n    for item in items:\n        if item[\"text\"] == \"\":\n            continue\n        row = {\"text\": item[\"text\"], \"fact\": \"\", \"user_explain\": \"\", \"our_guess\": \"\", \"missing\": False}\n        if item[\"kind\"] in (\"fact\", \"user_explain\", \"our_guess\"):\n            row[item[\"kind\"]] = item[\"text\"]\n        result.append(row)\n    return result\nresult = organize_feedback(items)\n");
  await page.getByRole("button", { name: /运行并判定|运行并提交/ }).click();
  await wait(9000);
}
async function goto(level) {
  await page.getByRole("button", { name: new RegExp(level) }).first().click();
  await wait(400);
}
async function startRetry() {
  await page.getByRole("button", { name: /开始变体重试/ }).click();
  await wait(500);
}

// ---------------- R-3 ----------------
log("== R-3 变体重试掌握后题面与输入框对应 ==");
await fresh();
await master101Main();
await goto("1-03");
check("R3 1-03 first entry is main", !(await h1()).includes("变体") && (await body()).includes("2026-03-02 至 2026-03-08"), await h1());
await fill103(refSql, "今天天气不错", "今天天气不错", "今天天气不错");
check("R3 1-03 main fail not mastered", !(await nav(/1-03/)).includes("已掌握"));
await startRetry();
const t103 = await h1();
log("R3_103_VARIANT " + t103);
const r103 = await pass103Variant();
check("R3 1-03 variant mastered", (await nav(/1-03/)).includes("已掌握"), await nav(/1-03/));
async function check103(stage) {
  const title = await h1();
  const b = await body();
  const sql = await page.locator("textarea.code").inputValue();
  const variantShown = title.includes("已掌握 · 通过变体") && title.includes(t103.split("：").pop());
  const promptMatches = r103.isA ? (b.includes("2026-02-16") && !b.includes("2026-03-02 至 2026-03-08")) : (b.includes("download_case_material") || b.includes("下载案件材料"));
  check("R3 1-03 " + stage + " title shows passed variant", variantShown, title);
  check("R3 1-03 " + stage + " prompt matches variant answer", promptMatches && sql.trim() === r103.sql.trim(), "sql=" + sql.trim());
  check("R3 1-03 " + stage + " notice", b.includes("这一关是在变体重试「"));
}
await check103("right after mastery");
await shot("r3-103-variant-mastered");
await page.reload({ waitUntil: "networkidle" });
await wait(400);
await check103("after reload");
await goto("1-01");
await goto("1-03");
await check103("after switching away and back");
await shot("r3-103-after-return");

await goto("1-06");
check("R3 1-06 first entry is main", !(await h1()).includes("变体"), await h1());
await fill106("随便写一句测试。", ["随便写一句测试"]);
check("R3 1-06 main fail not mastered", !(await nav(/1-06/)).includes("已掌握"));
await startRetry();
const t106 = await h1();
log("R3_106_VARIANT " + t106);
const r106 = await pass106Variant();
check("R3 1-06 variant mastered", (await nav(/1-06/)).includes("已掌握"), await nav(/1-06/));
async function check106(stage) {
  const title = await h1();
  const b = await body();
  const essay = await page.locator("textarea.essay").inputValue();
  check("R3 1-06 " + stage + " title shows passed variant", title.includes("已掌握 · 通过变体") && title.includes(t106.split("：").pop()), title);
  const promptMatches = r106.isA ? b.includes("委托进度") && !b.includes("上周咨询记录交给主办律师") : b.includes("当事人反复问同一件事");
  const essayMatches = r106.isA ? essay.includes("委托进度") : essay.includes("重复追问");
  check("R3 1-06 " + stage + " prompt matches variant essay", promptMatches && essayMatches, "essay=" + essay.slice(0, 30));
}
await check106("right after mastery");
await shot("r3-106-variant-mastered");
await page.reload({ waitUntil: "networkidle" });
await wait(400);
await check106("after reload");
await goto("1-03");
await goto("1-06");
await check106("after switching away and back");
await shot("r3-106-after-return");

await goto("1-12");
check("R3 1-12 first entry is main", !(await h1()).includes("变体"), await h1());
await fail112Main();
check("R3 1-12 main fail not mastered", !(await nav(/1-12/)).includes("已掌握"), await nav(/1-12/));
await startRetry();
const t112 = await h1();
log("R3_112_VARIANT " + t112);
const r112 = await pass112Variant();
check("R3 1-12 variant mastered", (await nav(/1-12/)).includes("已掌握"), await nav(/1-12/));
async function check112(stage) {
  const title = await h1();
  const code = await page.locator("textarea.code").inputValue();
  check("R3 1-12 " + stage + " title shows passed variant", title.includes("已掌握 · 通过变体") && title.includes(t112.split("：").pop()), title);
  check("R3 1-12 " + stage + " code box keeps variant answer", code.includes(r112.marker), code.slice(0, 40).replace(/\n/g, " "));
  check("R3 1-12 " + stage + " notice", (await body()).includes("这一关是在变体重试「"));
}
await check112("right after mastery");
await shot("r3-112-variant-mastered");
await page.reload({ waitUntil: "networkidle" });
await wait(400);
await check112("after reload");
await goto("1-06");
await goto("1-12");
await check112("after switching away and back");
await shot("r3-112-after-return");

// 主线直接掌握的关卡仍显示正题（不受 R-3 影响）
await fresh();
await master101Main();
await goto("1-03");
await pass103Main();
check("R3 1-03 mastered on main shows main title", (await nav(/1-03/)).includes("已掌握") && !(await h1()).includes("变体"), await h1());
await goto("1-01");
check("R3 1-01 mastered on main shows main", !(await h1()).includes("重试"), await h1());

// 1-01 变体重试掌握后仍显示变体与「1-01 已掌握。」
await startRetry101("1-01-B");
await fillRetry101(["接待律师", "接待律师在外面用手机时", "回看这位当事人上次问过什么", "抽查时能打开此前的历史回复"]);
check("R3/B4 1-01 variant B retry mastered keeps variant page", (await h1()).includes("1-01 重试 · 变体：手机上看历史回复") && (await body()).includes("1-01 已掌握。"), await h1());
await page.reload({ waitUntil: "networkidle" });
await wait(300);
check("R3/B4 1-01 variant page kept after reload", (await h1()).includes("1-01 重试 · 变体：手机上看历史回复") && (await body()).includes("1-01 已掌握。"), await h1());

// ---------------- R-4 ----------------
log("== R-4 1-06 变体 B 提示 ==");
async function start106B() {
  await fresh();
  await master101Main();
  await goto("1-03");
  await pass103Main();
  await goto("1-06");
  await fill106("随便写一句测试。", ["随便写一句测试"]);
  await startRetry();
  await setState('st.levels["1-06"].draft.retry.current = "1-06-B";');
  await goto("1-06");
}
await start106B();
check("R4 on variant B", (await h1()).includes("当事人重复追问时的说明"), await h1());
const named = [
  "当事人重复追问。接待律师在当事人。",
  "当事人重复追问，接待律师在当事人。",
  "当事人重复追问。接待律师面对当事人。",
  "当事人重复追问。接待律师要回复。",
  "当事人重复追问。接待律师要说明。",
];
for (const [i, s] of named.entries()) {
  await fill106(s + tailB, evB);
  const fb = await feedback();
  const m = (await nav(/1-06/)).includes("已掌握");
  check("R4 named 「" + s + "」 not mastered", !m, await nav(/1-06/));
  if (i >= 3) check("R4 「" + s + "」 shows specific hint", fb.includes("还缺少「回复或说明要接上前次内容」"), fb);
  else check("R4 「" + s + "」 keeps 没有写出谁和场景", fb.includes("作文没有写出谁和场景"), fb);
  if (i === 3) await shot("r4-yaohuifu-specific-hint");
  if (i === 4) await shot("r4-yaoshuoming-specific-hint");
}
for (const s of ["当事人重复追问，接待律师要说明。", "当事人重复追问；接待律师要回复。", "当事人重复追问/接待律师/要说明。"]) {
  await fill106(s + tailB, evB);
  const fb = await feedback();
  check("R4 neighbor 「" + s + "」 not mastered with specific hint", !(await nav(/1-06/)).includes("已掌握") && fb.includes("还缺少「回复或说明要接上前次内容」"), fb);
}
await fill106("当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB, evB);
check("R4 good sentence without 同一位 mastered", (await nav(/1-06/)).includes("已掌握"), await nav(/1-06/));
await shot("r4-good-without-same-mastered");

// ---------------- P-1 .. P-8 ----------------
log("== 既有回归 P-1 至 P-8 ==");
await fresh();
await fill101(["测试测试", "测试测试", "测试测试", "测试测试"]);
check("P1 测试测试 not mastered", !(await nav(/1-01/)).includes("已掌握"));
check("P1 1-03 locked", await page.getByRole("button", { name: /1-03/ }).first().isDisabled());
await shot("p1-test-rejected");

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.evaluate(() => new Promise((res) => { const r = indexedDB.deleteDatabase("keyval-store"); r.onsuccess = () => res(); r.onerror = () => res(); r.onblocked = () => res(); }));
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("button", { name: /先问律所/ }).click();
await wait(300);
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await wait(300);
const b8 = await body();
check("P8 diagnostic left shows 已离开", (await nav(/诊断测验/)).includes("已离开"), await nav(/诊断测验/));
check("P8 not claimed done", !b8.includes("诊断测验已完成（或已保存进度）") && b8.includes("诊断测验已离开，进度已保存"));
await goto("诊断测验");
await page.locator("#d-D0-S1").fill("SELECT user_id FROM events;");
await page.locator("#d-D0-S1").locator("xpath=following::button[contains(., '运行并判定')][1]").click();
await wait(800);
const s1 = (await page.locator("#ds-D0-S1").innerText()).replace(/\s+/g, " ");
check("P7 wrong answer explains 错在哪/为什么/下次怎么做", s1.includes("错在哪") && s1.includes("为什么") && s1.includes("下次怎么做"), s1.slice(0, 120));
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await wait(200);
await page.getByRole("button", { name: /先写成谁/ }).click();
{
  const h = page.getByRole("button", { name: "先写成谁、场景、要完成什么和怎样算完成" });
  if (await h.count()) await h.click();
}
await master101Main();
await goto("1-03");
await fill103(refSql, "今天天气不错", "今天天气不错", "今天天气不错");
check("P2 weather note not mastered", !(await nav(/1-03/)).includes("已掌握"));
check("P2 1-06 locked", await page.getByRole("button", { name: /1-06/ }).first().isDisabled());
await page.setViewportSize({ width: 375, height: 800 });
await wait(300);
const p6 = await page.evaluate(() => {
  const wrap = document.querySelector(".events-table");
  const hint = document.querySelector(".table-scroll-hint");
  return { scrollable: wrap.scrollWidth >= wrap.clientWidth, hint: hint?.textContent || "", hintDisplay: hint ? getComputedStyle(hint).display : "" };
});
check("P6 narrow table scroll hint", p6.hint.includes("左右滑动") && p6.hintDisplay !== "none", JSON.stringify(p6));
await shot("p6-375");
await page.setViewportSize({ width: 1280, height: 900 });
await pass103Main();
check("P2 good limitation mastered", (await nav(/1-03/)).includes("已掌握"));

// P-5 hint 3 on 1-06 variant retry
await goto("1-06");
await fill106("随便写一句测试。", ["随便写一句测试"]);
await startRetry();
async function openHint(n) {
  const b = page.getByRole("button", { name: new RegExp("打开提示 " + n) });
  if ((await b.count()) && !(await b.first().isDisabled())) { await b.first().click(); await wait(200); return true; }
  return false;
}
await fill106("随便写一句测试。", ["随便写一句测试"]);
const o1 = await openHint(1);
await fill106("随便写一句测试。", ["随便写一句测试"]);
const o2 = await openHint(2);
await fill106("随便写一句测试。", ["随便写一句测试"]);
const o3 = await openHint(3);
check("P5 hints 1-3 opened on 1-06 variant", o1 && o2 && o3, JSON.stringify([o1, o2, o3]));
await pass106Variant();
const b5 = await body();
check("P5 hint 3 pass on variant not mastered", !(await nav(/1-06/)).includes("已掌握") && b5.includes("提示 3"), (await nav(/1-06/)) + " / " + (await h1()));
await shot("p5-hint3-not-mastered");
if (!(await nav(/1-06/)).includes("已掌握")) {
  await pass106Variant();
}
check("variant retry after hint3 can master without hint3", (await nav(/1-06/)).includes("已掌握"), (await nav(/1-06/)) + " / " + (await h1()));
check("R3 after mastering on variant (post hint3) shows variant", (await h1()).includes("已掌握 · 通过变体"), await h1());

// P-3 / P-4 on a fresh 1-06 main
await fresh();
await master101Main();
await goto("1-03");
await pass103Main();
await goto("1-06");
await fill106("随便写一句测试。", ["随便写一句测试"]);
check("P3 nonsense essay not mastered", !(await nav(/1-06/)).includes("已掌握"));
check("P3 1-12 locked", await page.getByRole("button", { name: /1-12/ }).first().isDisabled());
const fb3 = await feedback();
await fill106("", ["见正文"]);
const fb4 = await feedback();
check("P3 empty essay not mastered", !(await nav(/1-06/)).includes("已掌握"));
check("P4 feedback uses Chinese dimension names", !/audience|no_fact|hypothesis|\bdone\b/.test(fb3 + fb4) && /对象和场景具体|完成标准可检查|假设/.test(fb3 + fb4), fb4.slice(0, 160));
await shot("p3-p4-feedback");

// ---------------- B4 ----------------
log("== 既有回归 B4 ==");
await fresh();
await master101Main();
await setState('st.reviewVariantId = "1-01-B"; st.reviewDone = false; st.reviewDraft = {}; st.currentScreen = "review";');
async function fillReview(values) {
  const areas = page.locator("main textarea");
  for (let i = 0; i < 4; i++) await areas.nth(i).fill(values[i]);
  await page.getByRole("button", { name: /提交复习/ }).click();
  await wait(400);
}
const reviewDone = async () => (await nav(/复习回合/)).includes("已完成");
check("B4 review is variant B", (await body()).includes("手机上看历史回复"));
await fillReview(["接待律师", "在外面用手机时", "回看这位当事人上次", "抽查时能打开历史回复"]);
check("B4 review frag1 rejected", !(await reviewDone()));
await fillReview(["接待律师", "在外面接待用手机时", "回看这位当事人问过", "抽查时能打开此前的历史回复"]);
check("B4 review frag2 rejected", !(await reviewDone()));
await fillReview(["接待律师", "接待律师在外面用手机时", "回看这位当事人上次问过什么", "抽查时能打开此前的历史回复"]);
check("B4 review good passes", await reviewDone());

await startRetry101("1-01-B");
await fillRetry101(["接待律师", "在外面用手机时", "回看这位当事人上次", "抽查时能打开历史回复"]);
check("B4 retry frag1 not mastered", !(await nav(/1-01/)).includes("已掌握"));
check("B4 retry frag1 feedback", (await feedback()).includes("「要完成什么」只写了关键词"), await feedback());
await fillRetry101(["接待律师", "在外面接待用手机时", "回看这位当事人问过", "抽查时能打开此前的历史回复"]);
check("B4 retry frag2 not mastered", !(await nav(/1-01/)).includes("已掌握"));
await fillRetry101(["接待律师", "接待律师在外面用手机时", "回看这位当事人上次问过什么", "抽查时能打开此前的历史回复"]);
check("B4 retry good mastered", (await nav(/1-01/)).includes("已掌握"));
check("B4 retry notice 1-01 已掌握。", (await body()).includes("1-01 已掌握。"));
await shot("b4-retry-good-mastered");
await startRetry101("1-01-A");
await fillRetry101(["接待律师", "时当事人交来材料", "材料按名称排", "抽查约定排好材料"]);
check("B4 retry A keyword1 not mastered", !(await nav(/1-01/)).includes("已掌握"));
await fillRetry101(["接待律师", "今天天气不错当事人交来材料时", "材料按名称排好看一下", "抽查材料按名称"]);
check("B4 retry A keyword2 not mastered", !(await nav(/1-01/)).includes("已掌握"));

log("FAILED_CHECKS " + fails);
log(errors.length ? "CONSOLE_ERRORS " + JSON.stringify(errors) : "CONSOLE_CLEAN");
fs.writeFileSync(OUT + "browser-fix-playtest-r1-r4-output.txt", lines.join("\n") + "\n");
await browser.close();
