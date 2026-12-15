import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
await context.addInitScript(() => {
  navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
  caches.keys().then((ks) => ks.forEach((k) => caches.delete(k)));
});
const page = await context.newPage();
const errors = [];
const reqs = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
page.on("response", (res) => { if (res.url().includes("sql") || res.url().includes("wasm")) reqs.push(res.status() + " " + res.url()); });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /先问律所/ }).click();
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await page.getByRole("button", { name: /先写成谁/ }).click();
await page.locator("#f-who").fill("律所接待律师");
await page.locator("#f-situation").fill("要把上周咨询记录交给主办律师核对时");
await page.locator("#f-goal").fill("拿到约定范围内的咨询记录");
await page.locator("#f-done").fill("抽查时导出内容是咨询记录而不是收费说明");
await page.getByRole("button", { name: /提交改写/ }).click();
await page.waitForTimeout(500);
await page.getByRole("button", { name: /1-03/ }).click();
await page.waitForTimeout(300);
await page.locator("textarea.code").fill("SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';");
await page.locator("textarea").nth(1).fill("不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。");
const evidInputs = page.locator('textarea[placeholder*="摘出"]');
const n = await evidInputs.count();
for (let i = 0; i < n; i++) {
  await evidInputs.nth(i).fill("不能。这只说明这一周有点击导出咨询记录的事件");
}
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await page.waitForTimeout(1500);
const body = await page.locator("body").innerText();
console.log("SQL_REQS");
reqs.forEach((r) => console.log(r));
console.log("HAS_QUERY_OK", body.includes("查询正确") || body.includes("已掌握"));
console.log("HAS_WASM_FAIL", errors.some((e) => e.includes("WebAssembly") || e.includes("wasm")));
await page.screenshot({ path: new URL("../screenshot-103.png", import.meta.url).pathname, fullPage: true });
if (errors.length) { console.log('ERRORS'); errors.forEach((e) => console.log(e)); process.exitCode = 2; } else console.log('CONSOLE_CLEAN');
await browser.close();
