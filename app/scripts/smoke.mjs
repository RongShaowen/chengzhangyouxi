import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /先问律所/ }).click();
await page.waitForTimeout(500);
const title = await page.locator("h1").first().textContent();
console.log("AFTER_FIRST_DECISION:", title);
if (!title || !title.includes("诊断")) {
  console.log("FAIL: expected diagnostic after first decision");
  process.exitCode = 1;
} else {
  console.log("PASS: diagnostic opened after first decision");
}
await page.screenshot({ path: new URL("../screenshot-after-first-decision.png", import.meta.url).pathname, fullPage: true });

if (errors.length) {
  console.log("ERRORS");
  errors.forEach((e) => console.log(e));
  process.exitCode = 2;
} else {
  console.log("CONSOLE_CLEAN");
}
await browser.close();
