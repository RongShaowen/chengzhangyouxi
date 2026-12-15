import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const outDir = new URL('../', import.meta.url).pathname;
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const errors = [];

async function shot(name, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("pageerror", (e) => errors.push(name + ": " + e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(name + " console: " + msg.text());
  });
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: outDir + name, fullPage: true });
  await page.close();
}

await shot("screenshot-desktop.png", 1280, 800);
await shot("screenshot-mobile-375.png", 375, 812);

await browser.close();
console.log("SCREENSHOTS_OK");
if (errors.length) {
  console.log("CONSOLE_ERRORS");
  for (const e of errors) console.log(e);
  process.exitCode = 2;
} else {
  console.log("CONSOLE_CLEAN");
}
