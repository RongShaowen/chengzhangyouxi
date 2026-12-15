import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const CHROME = process.env.CHROME_PATH || "/opt/google/chrome/chrome";
const BASE = process.env.APP_URL || "http://127.0.0.1:5173/";
const outFile = path.resolve(import.meta.dirname, "../browser-offline-console-output.txt");

const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const lines = [];
const log = (s) => { console.log(s); lines.push(s); };
let phase = "online-first";
let errors = [];
let http4xx = [];
page.on("pageerror", (e) => errors.push(phase + " pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(phase + " console: " + m.text()); });
page.on("response", (r) => { if (r.status() >= 400) http4xx.push(phase + " " + r.status() + " " + r.url()); });

const bodyText = async () => (await page.locator("body").innerText()).replace(/\s+/g, " ");

// 1. 首次在线打开
await page.goto(BASE, { waitUntil: "networkidle" });
await page.evaluate(async () => {
  await navigator.serviceWorker.ready;
});
await page.waitForTimeout(500);
log("FIRST_LOAD_TITLE " + (await page.title()));
log("FIRST_LOAD_HAS_101 " + (await bodyText()).includes("1-01 律所要个导出按钮"));
log("HTTP_4XX " + JSON.stringify(http4xx));
log("CONSOLE_ERRORS_FIRST_LOAD " + JSON.stringify(errors));

// 2. 再在线打开一次，让 Service Worker 接管并写入运行时缓存
phase = "online-reload";
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(800);
const cacheInfo = await page.evaluate(async () => {
  const names = await caches.keys();
  const detail = {};
  for (const n of names) {
    const cache = await caches.open(n);
    detail[n] = (await cache.keys()).map((r) => r.url);
  }
  return detail;
});
const allCached = Object.values(cacheInfo).flat();
log("CACHE_KEYS " + JSON.stringify(Object.keys(cacheInfo)));
log("CACHED_ASSET_JS " + allCached.some((u) => /\/assets\/index-.*\.js$/.test(u)));
log("CACHED_ASSET_CSS " + allCached.some((u) => /\/assets\/index-.*\.css$/.test(u)));
log("CACHED_FAVICON " + allCached.some((u) => /\/icons\/icon-192\.png$/.test(u)));
log("CACHED_COUNT " + allCached.length);

// 3. 断网重开：页面必须起得来
phase = "offline-reload";
await ctx.setOffline(true);
let offlineRender = false;
let offlineError = "";
try {
  await page.reload({ waitUntil: "domcontentloaded", timeout: 20000 });
  await page.waitForTimeout(1200);
  const text = await bodyText();
  offlineRender = text.includes("1-01 律所要个导出按钮") && text.includes("清澜助手");
} catch (e) {
  offlineError = String(e).split("\n")[0];
}
log("OFFLINE_RENDER " + offlineRender);
if (offlineError) log("OFFLINE_ERROR " + offlineError);

// 4. 断网状态下做出第一个决定并打开 1-03，确认 SQL 判题仍可运行
async function offlinePlay() {
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: /先写成谁/ }).click();
  await page.waitForSelector("#f-who", { state: "visible" });
  const good = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
  const ids = ["who", "situation", "goal", "done"];
  for (let i = 0; i < 4; i++) {
    const field = page.locator("#f-" + ids[i]);
    await field.click();
    await field.fill(good[i]);
    if ((await field.inputValue()) !== good[i]) throw new Error("field not filled: " + ids[i]);
  }
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await page.waitForTimeout(500);
  const nav101 = (await page.getByRole("button", { name: /1-01/ }).first().innerText()).replace(/\s+/g, " ");
  log("OFFLINE_101 " + nav101);
  log("OFFLINE_101_FEEDBACK " + JSON.stringify((await page.locator(".feedback").allInnerTexts()).map((f) => f.replace(/\s+/g, " "))));

  const btn103 = page.getByRole("button", { name: /1-03/ }).first();
  log("OFFLINE_103_UNLOCKED " + (!(await btn103.isDisabled())));
  await btn103.click();
  await page.waitForTimeout(400);
  const sql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";
  const lim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
  await page.locator("textarea.code").fill(sql);
  const areas = page.locator("main textarea");
  await areas.nth(1).fill(lim);
  await areas.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
  await areas.nth(3).fill("三行只来自两家律所");
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(1500);
  const body = await bodyText();
  const nav103 = (await page.getByRole("button", { name: /1-03/ }).first().innerText()).replace(/\s+/g, " ");
  log("OFFLINE_103_NAV " + nav103);
  log("OFFLINE_103_MASTERED " + nav103.includes("已掌握"));
  log("OFFLINE_103_SQL_RAN " + (/查询正确|查询不对|行数/.test(body)));
  log("OFFLINE_103_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 200)));
}
try {
  await offlinePlay();
} catch (e) {
  log("OFFLINE_PLAY_ERROR " + String(e).split("\n")[0]);
}

log("HTTP_4XX_ALL " + JSON.stringify(http4xx));
log("CONSOLE_ERRORS_ALL " + JSON.stringify(errors));
log("CONSOLE_CLEAN " + (errors.length === 0 && http4xx.length === 0 ? "yes" : "no"));

await ctx.setOffline(false);
fs.writeFileSync(outFile, lines.join("\n") + "\n");
await browser.close();
