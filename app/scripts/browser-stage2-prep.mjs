// 阶段 2 工程底座 + E4 浏览器验证：首页、核心流程、1-03/1-06 文案、章节总览、进度导出/导入、控制台 0 报错 0 404
import { chromium } from "playwright";
import fs from "node:fs";

const OUT = "/workspace/project/app/";
const BASE = "http://127.0.0.1:5173/";
const browser = await chromium.launch({ headless: true, executablePath: "/opt/google/chrome/chrome" });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
const responses = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console.error: " + m.text() + " @ " + (m.location()?.url || "")); });
page.on("response", (r) => { responses.push(r.status() + " " + r.url()); if (r.status() >= 400) errors.push("HTTP " + r.status() + " " + r.url()); });
page.on("requestfailed", (r) => errors.push("requestfailed " + r.url() + " " + (r.failure()?.errorText || "")));
page.on("dialog", async (d) => { errors.push("dialog: " + d.message()); await d.dismiss(); });

const lines = [];
let fails = 0;
const log = (s) => { console.log(s); lines.push(s); };
const check = (name, cond, detail = "") => { if (!cond) fails++; log((cond ? "PASS " : "FAIL ") + name + (detail ? " :: " + detail : "")); };
const nav = async (re) => (await page.getByRole("button", { name: re }).first().innerText()).replace(/\s+/g, " ");
const body = async () => page.locator("body").innerText();
const h1 = async () => (await page.locator("h1").allInnerTexts()).join(" | ");
const feedback = async () => { const f = page.locator(".feedback").first(); return (await f.count()) ? (await f.innerText()).replace(/\s+/g, " ") : ""; };
const shot = (name) => page.screenshot({ path: OUT + "screenshot-stage2-prep-" + name + ".png", fullPage: true });
const wait = (ms) => page.waitForTimeout(ms);
const goto = async (level) => { await page.getByRole("button", { name: new RegExp(level) }).first().click(); await wait(400); };

async function fresh() {
  await page.goto(BASE, { waitUntil: "networkidle" });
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
async function readState() {
  return page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open("keyval-store", 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return new Promise((res, rej) => { const tx = db.transaction("keyval", "readonly"); const g = tx.objectStore("keyval").get("qinglan-pm-stage1-progress"); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
  });
}
async function importFile(name, text) {
  const p = OUT + "regression-stage2-prep/" + name;
  fs.writeFileSync(p, text);
  await page.locator("#import-file").setInputFiles(p);
  await wait(600);
  return (await page.locator("#import-notice").count()) ? (await page.locator("#import-notice").innerText()) : "";
}

const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
const refSql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";
const goodLim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
const essayGood = "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。";
const code112 = fs.readFileSync ? null : null;
fs.mkdirSync(OUT + "regression-stage2-prep", { recursive: true });

log("== 首页与 favicon ==");
const resp = await page.goto(BASE, { waitUntil: "networkidle" });
check("home HTTP 200", resp.status() === 200, String(resp.status()));
const html = await page.content();
const asset = (html.match(/assets\/index-[^"]+\.js/) || [""])[0];
log("BUILD_ASSET " + asset);
check("index references favicon.ico", /rel="icon" href="\.\/favicon\.ico"/.test(html));
const fav = await page.request.get(BASE + "favicon.ico");
log("FAVICON_STATUS " + fav.status() + " " + fav.headers()["content-type"] + " bytes=" + (await fav.body()).length);
check("favicon.ico HTTP 200", fav.status() === 200);
const faviconRequested = responses.filter((r) => r.includes("favicon"));
log("FAVICON_REQUESTS " + JSON.stringify(faviconRequested));
log("FAVICON_NOTE 无头 Chrome 不一定主动请求 favicon；以直接请求 200 与全程无 favicon 404/控制台报错为准");
check("no favicon error recorded", !faviconRequested.some((r) => !r.startsWith("200")));
check("home shows 1-01 first decision", (await body()).includes("先问律所"));
await shot("home");

log("== 章节总览（阶段 2 底座） ==");
await page.locator("#chapter-overview summary").click();
const ov = await page.locator("#chapter-overview").innerText();
check("overview lists 6 units", ["单元 1", "单元 2", "单元 3", "单元 4", "单元 5", "单元 6"].every((u) => ov.includes(u)));
const levelLis = await page.locator("#chapter-overview li[data-level]").count();
check("overview lists 36 levels", levelLis === 36, String(levelLis));
const skipLines = await page.locator("#chapter-overview .skip-entry").allInnerTexts();
log("SKIP_ENTRIES " + JSON.stringify(skipLines));
check("6 skip tests shown as 尚未开放", skipLines.length === 6 && skipLines.every((t) => t.includes("尚未开放")));
check("no skip test start button", (await page.getByRole("button", { name: /跳级测验/ }).count()) === 0);
check("Boss reserved", (await page.locator('[data-boss="BOSS1"]').innerText()).includes("预留"));
check("1-02 shown 待交付", (await page.locator('li[data-level="1-02"]').innerText()).includes("待交付"));
await shot("chapter-overview");

log("== 核心流程 1-01 → D0 → 1-03 → 1-06 → 1-12 ==");
await fresh();
check("D0 reachable after first decision", true);
for (const [i, id] of ["who", "situation", "goal", "done"].entries()) await page.locator("#f-" + id).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await wait(400);
check("1-01 main mastered", (await nav(/1-01/)).includes("已掌握"), await nav(/1-01/));
check("1-03 opened", (await nav(/1-03/)).includes("进行中"), await nav(/1-03/));

await goto("1-03");
const note103 = await page.locator("main p.muted", { hasText: "这是自评" }).first().innerText();
log("NOTE_103 " + note103);
check("1-03 note mentions 结合自评量表与本机内容规则校验", note103.includes("结合自评量表与本机内容规则校验"));
check("1-03 note mentions 不经由 AI 评分", note103.includes("不经由 AI 评分"));
check("1-03 note no longer says 尚未独立核对", !(await body()).includes("尚未独立核对"));
await shot("1-03-note");
await page.locator("textarea.code").fill(refSql);
let areas = page.locator("main textarea");
await areas.nth(1).fill("今天天气不错");
await areas.nth(2).fill("今天天气不错");
await areas.nth(3).fill("今天天气不错");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await wait(900);
check("1-03 nonsense limitation with default scores still rejected", !(await nav(/1-03/)).includes("已掌握"), (await feedback()).slice(0, 120));
await page.locator("textarea.code").fill(refSql);
areas = page.locator("main textarea");
await areas.nth(1).fill(goodLim);
await areas.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
await areas.nth(3).fill("三行只来自两家律所");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await wait(900);
check("1-03 qualified mastered", (await nav(/1-03/)).includes("已掌握"), await nav(/1-03/));

await goto("1-06");
const note106 = await page.locator("main .notice", { hasText: "这是自评" }).first().innerText();
log("NOTE_106 " + note106);
check("1-06 note mentions 结合自评量表与本机内容规则校验", note106.includes("结合自评量表与本机内容规则校验"));
check("1-06 note mentions 不经由 AI 评分", note106.includes("不经由 AI 评分"));
check("1-06 note no longer says 尚未独立核对", !(await body()).includes("尚未独立核对"));
await shot("1-06-note");
async function fill106(essay, evs) {
  await page.locator("textarea.essay").fill(essay);
  const a = page.locator("main textarea");
  const n = await a.count();
  for (let i = 1; i < n; i++) await a.nth(i).fill(evs);
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await wait(700);
}
await fill106("随便写一句测试。", "随便写一句测试");
check("1-06 nonsense essay with default scores still rejected", !(await nav(/1-06/)).includes("已掌握"), (await feedback()).slice(0, 120));
await fill106(essayGood, "");
areas = page.locator("main textarea");
await areas.nth(1).fill("接待律师要把咨询记录导出来");
await areas.nth(2).fill("抽查导出内容是咨询记录");
await areas.nth(3).fill("检索没取到导出说明");
await areas.nth(4).fill("验证办法是看失败会话检索结果");
await page.getByRole("button", { name: /提交作文与自评/ }).click();
await wait(700);
check("1-06 qualified mastered", (await nav(/1-06/)).includes("已掌握"), (await nav(/1-06/)) + " / " + (await feedback()).slice(0, 120));

await goto("1-12");
const starter = await page.locator("textarea.code").inputValue();
const impl = starter.replace("    # 在这里写你的实现\n    return []", [
  "    result = []",
  "    for item in items:",
  "        row = {\"text\": item[\"text\"], \"fact\": \"\", \"user_explain\": \"\", \"our_guess\": \"\", \"missing\": item[\"text\"] == \"\"}",
  "        if item[\"text\"] != \"\" and item[\"kind\"] in (\"fact\", \"user_explain\", \"our_guess\"):",
  "            row[item[\"kind\"]] = item[\"text\"]",
  "        result.append(row)",
  "    return result",
].join("\n"));
check("1-12 starter replaced", impl !== starter);
await page.locator("textarea.code").fill(impl);
await page.getByRole("button", { name: /运行并判定|运行并提交/ }).click();
await wait(15000);
check("1-12 main mastered", (await nav(/1-12/)).includes("已掌握"), (await nav(/1-12/)) + " / " + (await feedback()).slice(0, 120));

log("== 复习回合 ==");
await goto("复习回合");
await setState('st.reviewVariantId = "1-01-B"; st.reviewDone = false; st.reviewDraft = {}; st.currentScreen = "review";');
areas = page.locator("main textarea");
const rv = ["接待律师", "接待律师在外面用手机时", "回看这位当事人上次问过什么", "抽查时能打开此前的历史回复"];
for (let i = 0; i < 4; i++) await areas.nth(i).fill(rv[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await wait(400);
check("review completed", (await nav(/复习回合/)).includes("已完成"), await nav(/复习回合/));

log("== 变体重试（1-01 变体 A） ==");
await fresh();
for (const id of ["who", "situation", "goal", "done"]) await page.locator("#f-" + id).fill("aa");
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await wait(300);
await page.getByRole("button", { name: /开始变体重试/ }).click();
await wait(300);
await setState('st.levels["1-01"].draft.retry.current = "1-01-A";');
const goodA = ["接待律师", "当事人交来案件材料之后，主办律师要接着查看这些材料时", "把案件材料按名称排好，让主办律师接着看", "抽查这类请求时，材料按约定方式排好"];
for (const [i, id] of ["who", "situation", "goal", "done"].entries()) await page.locator("#r-" + id).fill(goodA[i]);
await page.getByRole("button", { name: /提交变体重试/ }).click();
await wait(400);
check("1-01 variant A retry mastered", (await nav(/1-01/)).includes("已掌握"), await h1());

log("== 1-03 / 1-06 变体重试页面文案 ==");
await fresh();
for (const [i, id] of ["who", "situation", "goal", "done"].entries()) await page.locator("#f-" + id).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await wait(400);
await goto("1-03");
await page.locator("textarea.code").fill("SELECT 1");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await wait(900);
await page.getByRole("button", { name: /开始变体重试/ }).click();
await wait(500);
check("1-03 retry page is variant", (await h1()).includes("变体"), await h1());
check("1-03 retry note updated", (await body()).includes("结合自评量表与本机内容规则校验") && !(await body()).includes("尚未独立核对"));
await fresh();
for (const [i, id] of ["who", "situation", "goal", "done"].entries()) await page.locator("#f-" + id).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await wait(400);
await goto("1-03");
await page.locator("textarea.code").fill(refSql);
areas = page.locator("main textarea");
await areas.nth(1).fill(goodLim);
await areas.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
await areas.nth(3).fill("三行只来自两家律所");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await wait(900);
await goto("1-06");
await fill106("随便写一句测试。", "随便写一句测试");
await page.getByRole("button", { name: /开始变体重试/ }).click();
await wait(500);
check("1-06 retry page is variant", (await h1()).includes("变体"), await h1());
const note106r = await page.locator("main .notice", { hasText: "这是自评" }).first().innerText();
log("NOTE_106_RETRY " + note106r);
check("1-06 retry note updated", note106r.includes("结合自评量表与本机内容规则校验") && note106r.includes("不经由 AI 评分") && !(await body()).includes("尚未独立核对"));

log("== 进度导出 / 导入（E3） ==");
// 准备：1-01 已掌握，1-03 草稿
await fresh();
for (const [i, id] of ["who", "situation", "goal", "done"].entries()) await page.locator("#f-" + id).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await wait(400);
await goto("1-03");
await page.locator("textarea.code").fill("SELECT event_id FROM events -- 导出前草稿");
await wait(300);
const dl = page.waitForEvent("download");
await page.getByRole("button", { name: "导出进度" }).click();
const download = await dl;
const exportPath = OUT + "regression-stage2-prep/exported-progress.json";
await download.saveAs(exportPath);
const exported = JSON.parse(fs.readFileSync(exportPath, "utf-8"));
log("EXPORT_KEYS " + JSON.stringify(Object.keys(exported)));
check("export has format and schemaVersion", exported.format === "qinglan-pm-progress" && exported.schemaVersion === 2 && exported.version === 1);
check("export keeps 1-01 mastered and 1-03 draft", exported.levels["1-01"].mastered === true && String(exported.levels["1-03"].draft.sql).includes("导出前草稿"));
check("export includes skipTests object", exported.skipTests && typeof exported.skipTests === "object");

// 改变当前进度，再导入
await fresh();
check("after reset 1-01 not mastered", !(await nav(/1-01/)).includes("已掌握"));
let notice = await importFile("exported-progress.json", fs.readFileSync(exportPath, "utf-8"));
check("import valid export succeeds", notice.includes("进度已导入"), notice);
check("import restores 1-01 mastered", (await nav(/1-01/)).includes("已掌握"), await nav(/1-01/));
await goto("1-03");
check("import restores 1-03 draft", (await page.locator("textarea.code").inputValue()).includes("导出前草稿"));
await page.reload({ waitUntil: "networkidle" });
check("imported progress persists after reload", (await nav(/1-01/)).includes("已掌握"));
await shot("import-restored");

// 阶段 1 旧版导出
const legacy = { ...exported };
delete legacy.format; delete legacy.schemaVersion; delete legacy.exportedAt; delete legacy.skipTests;
legacy.levels["1-03"].draft.sql = "SELECT 1 -- 旧版导出草稿";
notice = await importFile("legacy-stage1.json", JSON.stringify(legacy, null, 2));
check("import legacy stage-1 export succeeds", notice.includes("进度已导入"), notice);
await goto("1-03");
check("legacy import restores draft", (await page.locator("textarea.code").inputValue()).includes("旧版导出草稿"));
const before = await readState();

// 非法输入
notice = await importFile("broken.json", "{ this is not json");
check("invalid JSON rejected with Chinese message", notice.startsWith("导入失败") && notice.includes("不是合法的 JSON"), notice);
notice = await importFile("damaged.json", JSON.stringify({ ...exported, levels: { "1-01": exported.levels["1-01"] } }));
check("damaged structure rejected with Chinese message", notice.startsWith("导入失败") && notice.includes("结构损坏"), notice);
notice = await importFile("array.json", "[1,2,3]");
check("non-object JSON rejected", notice.startsWith("导入失败"), notice);
const after = await readState();
check("failed imports do not change progress", JSON.stringify({ ...before, updatedAt: 0 }) === JSON.stringify({ ...after, updatedAt: 0 }));
await goto("1-03");
check("UI still shows progress after failed imports", (await page.locator("textarea.code").inputValue()).includes("旧版导出草稿") && (await nav(/1-01/)).includes("已掌握"));
await shot("import-invalid-rejected");

await page.setViewportSize({ width: 375, height: 800 });
await page.reload({ waitUntil: "networkidle" });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
check("375px no horizontal overflow", !overflow);
await shot("375");

log("RESPONSES " + responses.length + " requests; non-2xx: " + JSON.stringify(responses.filter((r) => !/^2|^3/.test(r))));
log("FAILED_CHECKS " + fails);
log(errors.length ? "CONSOLE_ERRORS " + JSON.stringify(errors) : "CONSOLE_CLEAN");
fs.writeFileSync(OUT + "browser-stage2-prep-output.txt", lines.join("\n") + "\n");
await browser.close();
process.exit(fails || errors.length ? 1 : 0);
