import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

async function fresh() {
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.evaluate(() => indexedDB.deleteDatabase("keyval-store"));
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await page.getByRole("button", { name: /先写成谁/ }).click();
  const handling = page.getByRole("button", { name: "先写成谁、场景、要完成什么和怎样算完成" });
  if (await handling.count()) await handling.click();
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

const frag1 = ["接待律师", "在外面用手机时", "回看这位当事人上次", "抽查时能打开历史回复"];
const frag2 = ["接待律师", "在外面接待用手机时", "回看这位当事人问过", "抽查时能打开此前的历史回复"];
const goodBphone = ["接待律师", "接待律师在外面用手机时", "回看这位当事人上次问过什么", "抽查时能打开此前的历史回复"];
const goodB = ["接待律师", "在外面接待、不在办公室电脑前", "回看这位当事人上次问过什么", "在手机上能打开该当事人此前的回复"];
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
await page.getByRole("button", { name: /复习回合/ }).click();
await page.waitForTimeout(300);
console.log("REVIEW_SCREEN " + JSON.stringify((await page.locator("h1").allInnerTexts())));
console.log("TEXTAREAS " + await page.locator("textarea").count());
await fillReview(frag1);
console.log("REVIEW_FRAG1_DONE " + (await nav(/复习回合/)).includes("已完成"));
console.log("REVIEW_FRAG1_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-b4-goal-frag1-review.png", fullPage: true });
await fillReview(frag2);
console.log("REVIEW_FRAG2_DONE " + (await nav(/复习回合/)).includes("已完成"));
await page.screenshot({ path: "/project/app/screenshot-b4-goal-frag2-review.png", fullPage: true });
await fillReview(goodBphone);
console.log("REVIEW_PREVIOUS_GOOD_DONE " + (await nav(/复习回合/)).includes("已完成"));
await page.screenshot({ path: "/project/app/screenshot-b4-goal-goodb-review.png", fullPage: true });

await fresh();
for (const id of ["who","situation","goal","done"]) await page.locator("#f-" + id).fill("aa");
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /开始变体重试/ }).click();
await page.waitForTimeout(300);
await setState(`st.levels["1-01"].draft.retry.current = "1-01-B";`);
console.log("RETRY_B_TITLE " + JSON.stringify(await page.locator("h1").allInnerTexts()));
await fillRetry(frag1);
console.log("RETRY_FRAG1_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-goal-frag1-retry.png", fullPage: true });
await fillRetry(frag2);
console.log("RETRY_FRAG2_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
await page.screenshot({ path: "/project/app/screenshot-b4-goal-frag2-retry.png", fullPage: true });
await fillRetry(goodBphone);
const body = await page.locator("body").innerText();
console.log("RETRY_PREVIOUS_GOOD_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
console.log("NOTICE_PREVIOUS_GOOD " + body.includes("1-01 已掌握。"));

await fresh();
for (const id of ["who","situation","goal","done"]) await page.locator("#f-" + id).fill("aa");
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /开始变体重试/ }).click();
await page.waitForTimeout(300);
await setState(`st.levels["1-01"].draft.retry.current = "1-01-B";`);
await fillRetry(goodB);
console.log("RETRY_TEST_GOOD_B_MASTERED " + (await nav(/1-01/)).includes("已掌握"));
console.log("NOTICE_TEST_GOOD_B " + (await page.locator("body").innerText()).includes("1-01 已掌握。"));
console.log(errors.length ? "CONSOLE_ERRORS " + errors.join(" | ") : "CONSOLE_CLEAN");
await browser.close();
