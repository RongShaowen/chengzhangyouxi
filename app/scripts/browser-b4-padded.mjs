import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

async function fresh() {
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.evaluate(() => indexedDB.deleteDatabase("keyval-store"));
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await page.getByRole("button", { name: /先写成谁/ }).click();
}

const nav = async (name) => (await page.getByRole("button", { name }).first().innerText()).replace(/\s+/g, " ");
const padded = ["接待律师律师", "手机啊啊啊啊啊", "历史啊啊啊啊啊", "打开历史啊啊啊"];
const goodB = ["接待律师", "在外面接待、不在办公室电脑前", "回看这位当事人上次问过什么", "在手机上能打开该当事人此前的回复"];
const goodA = ["接待律师", "当事人交来材料之后", "把案件材料按名称排好，让主办律师接着看", "抽查这类请求时，材料按约定方式排好"];

// Review padded
await fresh();
const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
for (let i = 0; i < 4; i++) await page.locator("#f-" + ["who","situation","goal","done"][i]).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
await page.evaluate(async () => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open("keyval-store", 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const st = await new Promise((res, rej) => { const tx = db.transaction("keyval", "readonly"); const g = tx.objectStore("keyval").get("qinglan-pm-stage1-progress"); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
  st.reviewVariantId = "1-01-B";
  st.reviewDone = false;
  st.reviewDraft = {};
  st.currentScreen = "review";
  await new Promise((res, rej) => { const tx = db.transaction("keyval", "readwrite"); tx.objectStore("keyval").put(st, "qinglan-pm-stage1-progress"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
});
await page.reload({ waitUntil: "networkidle" });
let areas = page.locator("main textarea");
for (let i = 0; i < 4; i++) await areas.nth(i).fill(padded[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await page.waitForTimeout(400);
console.log("REVIEW_PADDED_DONE " + (await nav(/复习回合/)).includes("已完成"));
console.log("REVIEW_PADDED_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-b4-padded.png", fullPage: true });
for (let i = 0; i < 4; i++) await areas.nth(i).fill(goodB[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await page.waitForTimeout(400);
console.log("REVIEW_GOOD_B_DONE " + (await nav(/复习回合/)).includes("已完成"));

await page.evaluate(async () => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open("keyval-store", 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const st = await new Promise((res, rej) => { const tx = db.transaction("keyval", "readonly"); const g = tx.objectStore("keyval").get("qinglan-pm-stage1-progress"); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
  st.reviewVariantId = "1-01-A";
  st.reviewDone = false;
  st.reviewDraft = {};
  if (st.levels.review) st.levels.review.lastFeedback = undefined;
  st.currentScreen = "review";
  await new Promise((res, rej) => { const tx = db.transaction("keyval", "readwrite"); tx.objectStore("keyval").put(st, "qinglan-pm-stage1-progress"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
});
await page.reload({ waitUntil: "networkidle" });
areas = page.locator("main textarea");
for (let i = 0; i < 4; i++) await areas.nth(i).fill(goodA[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await page.waitForTimeout(400);
console.log("REVIEW_GOOD_A_DONE " + (await nav(/复习回合/)).includes("已完成"));

// Retry padded
await fresh();
for (const id of ["who","situation","goal","done"]) await page.locator("#f-" + id).fill("aa");
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
console.log("AA_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await page.getByRole("button", { name: /开始变体重试/ }).click();
await page.waitForTimeout(300);
await page.evaluate(async () => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open("keyval-store", 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const st = await new Promise((res, rej) => { const tx = db.transaction("keyval", "readonly"); const g = tx.objectStore("keyval").get("qinglan-pm-stage1-progress"); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
  st.levels["1-01"].draft.retry.current = "1-01-B";
  await new Promise((res, rej) => { const tx = db.transaction("keyval", "readwrite"); tx.objectStore("keyval").put(st, "qinglan-pm-stage1-progress"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
});
await page.reload({ waitUntil: "networkidle" });
console.log("RETRY_TITLE " + JSON.stringify(await page.locator("h1").allInnerTexts()));
for (const [i, id] of ["who","situation","goal","done"].entries()) await page.locator("#r-" + id).fill(padded[i]);
await page.getByRole("button", { name: /提交变体重试/ }).click();
await page.waitForTimeout(400);
console.log("RETRY_PADDED_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
console.log("RETRY_PADDED_103 " + (await nav(/1-03/)));
await page.screenshot({ path: "/project/app/screenshot-b4-retry-padded.png", fullPage: true });

for (const [i, id] of ["who","situation","goal","done"].entries()) await page.locator("#r-" + id).fill(goodB[i]);
await page.getByRole("button", { name: /提交变体重试/ }).click();
await page.waitForTimeout(400);
const body = await page.locator("body").innerText();
console.log("RETRY_GOOD_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
console.log("NOTICE_STILL_UNMASTERED " + body.includes("1-01 还没有掌握"));
console.log("NOTICE_MASTERED " + body.includes("1-01 已掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-retry-mastered-notice.png", fullPage: true });
console.log(errors.length ? "CONSOLE_ERRORS " + errors.join(" | ") : "CONSOLE_CLEAN");
await browser.close();
