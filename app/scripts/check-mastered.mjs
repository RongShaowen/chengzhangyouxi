import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.evaluate(async () => { indexedDB.deleteDatabase("keyval-store"); });
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("button", { name: /先问律所/ }).click();
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await page.getByRole("button", { name: /先写成谁/ }).click();
const fill = async (f) => { for (const k of ["who","situation","goal","done"]) await page.locator("#f-"+k).fill(f[k]); };
await fill({ who: "aa", situation: "aa", goal: "aa", done: "aa" });
for (let i = 0; i < 3; i++) {
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await page.waitForTimeout(200);
  const n = i + 1;
  if (n <= 3) { const b = page.getByRole("button", { name: new RegExp("^打开提示 " + n + "$") }); if (await b.isEnabled()) await b.click(); }
  await page.waitForTimeout(200);
}
await fill({ who: "律所接待律师", situation: "要把上周咨询记录交给主办律师核对时", goal: "拿到约定范围内的咨询记录", done: "抽查时导出内容是咨询记录而不是收费说明" });
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: /开始变体重试/ }).click();
await page.waitForTimeout(300);
const title = await page.locator("h1").first().innerText();
const ans = title.includes("一键整理")
  ? { who: "接待律师", situation: "当事人交来材料之后", goal: "把案件材料按名称排好，让主办律师接着看", done: "抽查这类请求时，材料按约定方式排好" }
  : { who: "接待律师", situation: "在外面接待、不在办公室电脑前", goal: "回看这位当事人上次问过什么", done: "在手机上能打开该当事人此前的回复" };
for (const k of ["who","situation","goal","done"]) await page.locator("#r-"+k).fill(ans[k]);
await page.getByRole("button", { name: /提交变体重试/ }).click();
await page.waitForTimeout(400);
const statuses = await page.locator("p.status-text").allInnerTexts();
const fb = await page.locator(".feedback").allInnerTexts();
console.log("STATUS_TEXTS", JSON.stringify(statuses));
console.log("FEEDBACK", JSON.stringify(fb));
console.log("NAV", (await page.getByRole("button", { name: /1-01/ }).first().innerText()).replace(/\s+/g, " "));
await page.screenshot({ path: "/project/app/screenshot-b2-variant-mastered.png", fullPage: true });
await browser.close();
