import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.evaluate(() => indexedDB.deleteDatabase("keyval-store"));
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("button", { name: /先问律所/ }).click();
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await page.getByRole("button", { name: /先写成谁/ }).click();
const good = { who: "律所接待律师", situation: "要把上周咨询记录交给主办律师核对时", goal: "拿到约定范围内的咨询记录", done: "抽查时导出内容是咨询记录而不是收费说明" };
for (const k of Object.keys(good)) await page.locator("#f-" + k).fill(good[k]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);

async function setVariant(id) {
  await page.evaluate(async (id) => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open("keyval-store", 1); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const st = await new Promise((res, rej) => { const tx = db.transaction("keyval", "readonly"); const g = tx.objectStore("keyval").get("qinglan-pm-stage1-progress"); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
    st.reviewVariantId = id;
    st.reviewDone = false;
    st.reviewDraft = {};
    if (st.levels.review) st.levels.review.lastFeedback = undefined;
    st.currentScreen = "review";
    await new Promise((res, rej) => { const tx = db.transaction("keyval", "readwrite"); tx.objectStore("keyval").put(st, "qinglan-pm-stage1-progress"); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  }, id);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(300);
}
const navReview = async () => (await page.getByRole("button", { name: /复习回合/ }).first().innerText()).replace(/\s+/g, " ");

await setVariant("1-01-B");
console.log("B4B_TITLE " + (await page.locator("main").innerText()).includes("手机上看历史回复"));
const areas = page.locator("main textarea");
const stuff = ["aa", "手机", "历史", "xx"];
for (let i = 0; i < 4; i++) await areas.nth(i).fill(stuff[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await page.waitForTimeout(400);
console.log("B4B_STUFF_DONE " + (await navReview()).includes("已完成"));
console.log("B4B_STUFF_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-b4-review-b-stuff.png", fullPage: true });

const padded = ["接待律师", "上周咨询记录 手机", "范围内的记录 历史", "抽查内容是咨询记录"];
for (let i = 0; i < 4; i++) await areas.nth(i).fill(padded[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await page.waitForTimeout(400);
console.log("B4B_PADDED_EXPORT_DONE " + (await navReview()).includes("已完成"));

const copied = ["接待律师", "接待律师在核对上周咨询记录时", "要拿到范围内的记录", "抽查时内容是咨询记录"];
for (let i = 0; i < 4; i++) await areas.nth(i).fill(copied[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await page.waitForTimeout(400);
console.log("B4B_COPIED_MAIN_DONE " + (await navReview()).includes("已完成"));

const ok = ["接待律师", "在外面接待、不在办公室电脑前", "回看这位当事人上次问过什么", "在手机上能打开该当事人此前的回复"];
for (let i = 0; i < 4; i++) await areas.nth(i).fill(ok[i]);
await page.getByRole("button", { name: /提交复习/ }).click();
await page.waitForTimeout(400);
console.log("B4B_GOOD_DONE " + (await navReview()).includes("已完成"));
await page.screenshot({ path: "/project/app/screenshot-b4-review-b-good.png", fullPage: true });

console.log(errors.length ? "CONSOLE_ERRORS " + errors.join(" | ") : "CONSOLE_CLEAN");
await browser.close();
