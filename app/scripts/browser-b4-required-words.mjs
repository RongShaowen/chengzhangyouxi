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
async function setState(mut) {
  await page.evaluate(async (src) => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open("keyval-store", 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const st = await new Promise((res, rej) => { const tx = db.transaction("keyval", "readonly"); const g = tx.objectStore("keyval").get("qinglan-pm-stage1-progress"); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
    (new Function("st", src))(st);
    await new Promise((res, rej) => { const tx = db.transaction("keyval", "readwrite"); tx.objectStore("keyval").put(st, "qinglan-pm-stage1-progress"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  }, mut);
  await page.reload({ waitUntil: "networkidle" });
}
async function fillReview(values) {
  const areas = page.locator("main textarea");
  for (let i = 0; i < 4; i++) await areas.nth(i).fill(values[i]);
  await page.getByRole("button", { name: /提交复习/ }).click();
  await page.waitForTimeout(400);
}
async function fillRetry(values) {
  for (const [i, id] of ["who","situation","goal","done"].entries()) await page.locator("#r-" + id).fill(values[i]);
  await page.getByRole("button", { name: /提交变体重试/ }).click();
  await page.waitForTimeout(400);
}

const testB = ["接待律师", "手机历史的时候外面", "历史回复看一下问过", "打开历史回复一下抽查"];
const todayB = ["接待律师", "手机历史的时候测试", "历史回复看一下测试", "打开历史回复一下测试"];
const testA = ["接待律师", "案件材料的时候当事人交来", "整理材料一下按名称", "排好材料一下抽查"];
const timeB = ["接待律师律师", "手机历史的时候", "历史回复看一下", "打开历史回复一下"];
const goodB = ["接待律师", "在外面接待、不在办公室电脑前", "回看这位当事人上次问过什么", "在手机上能打开该当事人此前的回复"];
const goodA = ["接待律师", "当事人交来材料之后", "把案件材料按名称排好，让主办律师接着看", "抽查这类请求时，材料按约定方式排好"];
const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];

await fresh();
for (let i = 0; i < 4; i++) await page.locator("#f-" + ["who","situation","goal","done"][i]).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
await setState(`
  st.reviewVariantId = "1-01-B";
  st.reviewDone = false;
  st.reviewDraft = {};
  st.currentScreen = "review";
`);
await fillReview(testB);
console.log("REVIEW_B_TEST_DONE " + (await nav(/复习回合/)).includes("已完成"));
console.log("REVIEW_B_TEST_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-b4-required-review-b-test.png", fullPage: true });
await fillReview(todayB);
console.log("REVIEW_B_TODAY_DONE " + (await nav(/复习回合/)).includes("已完成"));
console.log("REVIEW_B_TODAY_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-b4-required-review-b-today.png", fullPage: true });
await fillReview(timeB);
console.log("REVIEW_TIME_B_DONE " + (await nav(/复习回合/)).includes("已完成"));
await fillReview(goodB);
console.log("REVIEW_GOOD_B_DONE " + (await nav(/复习回合/)).includes("已完成"));

await setState(`
  st.reviewVariantId = "1-01-A";
  st.reviewDone = false;
  st.reviewDraft = {};
  if (st.levels && st.levels.review) { st.levels.review.done = false; st.levels.review.mastered = false; }
  st.currentScreen = "review";
`);
await fillReview(testA);
console.log("REVIEW_A_TEST_DONE " + (await nav(/复习回合/)).includes("已完成"));
console.log("REVIEW_A_TEST_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-b4-required-review-a-test.png", fullPage: true });
await fillReview(goodA);
console.log("REVIEW_GOOD_A_DONE " + (await nav(/复习回合/)).includes("已完成"));

await fresh();
for (const id of ["who","situation","goal","done"]) await page.locator("#f-" + id).fill("aa");
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
console.log("AA_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await page.getByRole("button", { name: /开始变体重试/ }).click();
await page.waitForTimeout(300);
await setState(`st.levels["1-01"].draft.retry.current = "1-01-B";`);
console.log("RETRY_B_TITLE " + JSON.stringify(await page.locator("h1").allInnerTexts()));
await fillRetry(testB);
console.log("RETRY_B_TEST_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-required-retry-b-test.png", fullPage: true });
await fillRetry(todayB);
console.log("RETRY_B_TODAY_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-required-retry-b-today.png", fullPage: true });
await fillRetry(timeB);
console.log("RETRY_TIME_B_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await fillRetry(goodB);
const bodyB = await page.locator("body").innerText();
console.log("RETRY_GOOD_B_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
console.log("NOTICE_B_MASTERED " + bodyB.includes("1-01 已掌握。"));
console.log("NOTICE_B_STILL_UNMASTERED " + bodyB.includes("1-01 还没有掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-required-retry-b-good.png", fullPage: true });

await fresh();
for (const id of ["who","situation","goal","done"]) await page.locator("#f-" + id).fill("aa");
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /开始变体重试/ }).click();
await page.waitForTimeout(300);
await setState(`st.levels["1-01"].draft.retry.current = "1-01-A";`);
console.log("RETRY_A_TITLE " + JSON.stringify(await page.locator("h1").allInnerTexts()));
await fillRetry(testA);
console.log("RETRY_A_TEST_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-required-retry-a-test.png", fullPage: true });
await fillRetry(goodA);
const bodyA = await page.locator("body").innerText();
console.log("RETRY_GOOD_A_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
console.log("NOTICE_A_MASTERED " + bodyA.includes("1-01 已掌握。"));
console.log("NOTICE_A_STILL_UNMASTERED " + bodyA.includes("1-01 还没有掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-required-retry-a-good.png", fullPage: true });
console.log(errors.length ? "CONSOLE_ERRORS " + errors.join(" | ") : "CONSOLE_CLEAN");
await browser.close();
