import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const CHROME = process.env.CHROME_PATH || "/opt/google/chrome/chrome";
const BASE = process.env.APP_URL || "http://127.0.0.1:5173/";
const outFile = path.resolve(import.meta.dirname, "../browser-offline-all-levels-output.txt");

const browser = await chromium.launch({ headless: true, executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const lines = [];
const log = (s) => { console.log(s); lines.push(s); };
let phase = "online";
const errors = [];
page.on("pageerror", (e) => errors.push(phase + " pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(phase + " console: " + m.text()); });

const navText = async (re) => (await page.getByRole("button", { name: re }).first().innerText()).replace(/\s+/g, " ");
const bodyText = async () => (await page.locator("body").innerText()).replace(/\s+/g, " ");

async function fill101() {
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /先写成谁/ }).click();
  await page.waitForSelector("#f-who", { state: "visible" });
  const good = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
  for (const [i, id] of ["who", "situation", "goal", "done"].entries()) {
    const field = page.locator("#f-" + id);
    await field.click();
    await field.fill(good[i]);
    if ((await field.inputValue()) !== good[i]) throw new Error("1-01 field not filled: " + id);
  }
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await page.waitForTimeout(600);
}

async function master103() {
  await page.getByRole("button", { name: /1-03/ }).first().click();
  await page.waitForTimeout(400);
  const sql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";
  const lim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
  await page.locator("textarea.code").fill(sql);
  const areas = page.locator("main textarea");
  await areas.nth(1).fill(lim);
  await areas.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
  await areas.nth(3).fill("三行只来自两家律所");
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(1200);
  log("ONLINE_103 " + (await navText(/1-03/)));
}

async function master106() {
  await page.getByRole("button", { name: /1-06/ }).first().click();
  await page.waitForTimeout(400);
  const essay = "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。";
  const excerpts = ["接待律师要把咨询记录导出来", "抽查导出内容是咨询记录", "检索没取到导出说明", "验证办法是看失败会话检索结果"];
  await page.locator("textarea.essay").fill(essay);
  const areas = page.locator("main textarea");
  for (let i = 0; i < 4; i++) await areas.nth(i + 1).fill(excerpts[i]);
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(900);
  log("ONLINE_106 " + (await navText(/1-06/)));
}

const pyReference = `items = [
    {"text": "当事人问委托进度，助手回答了收费标准。", "kind": "fact"},
    {"text": "接待律师说：我觉得它根本不懂我们律所。", "kind": "user_explain"},
    {"text": "答非所问可能来自检索没取到委托进度说明。", "kind": "our_guess"},
    {"text": "", "kind": "fact"},
    {"text": "上周有 3 条工单写了答非所问。", "kind": "fact"},
]

def organize_feedback(items):
    result = []
    for item in items:
        row = {
            "text": item["text"],
            "fact": "",
            "user_explain": "",
            "our_guess": "",
            "missing": item["text"] == "",
        }
        if item["text"] != "" and item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result

result = organize_feedback(items)
`;

async function run112(tag, code, expectText) {
  await page.getByRole("button", { name: /1-12/ }).first().click();
  await page.waitForTimeout(500);
  await page.locator("textarea.code").fill(code);
  await page.getByRole("button", { name: /运行并判定|运行并提交/ }).click();
  let matched = false;
  for (let i = 0; i < 120; i++) {
    await page.waitForTimeout(1000);
    const feedback = (await page.locator(".feedback").allInnerTexts()).join(" ");
    if (feedback.includes(expectText)) { matched = true; break; }
  }
  log(tag + "_RESULT_PRESENT " + matched);
  log(tag + " " + (await navText(/1-12/)));
  log(tag + "_FEEDBACK " + JSON.stringify((await page.locator(".feedback").allInnerTexts()).map((s) => s.replace(/\s+/g, " ")).slice(0, 2)));
}

// 1. 在线打开并让 Service Worker 接管
await page.goto(BASE, { waitUntil: "networkidle" });
await page.evaluate(async () => { await navigator.serviceWorker.ready; });
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(800);
log("SW_CONTROLLER " + (await page.evaluate(() => !!navigator.serviceWorker.controller)));

// 2. 在线依次掌握 1-01 → 1-03 → 1-06 → 1-12（1-12 首次运行会拉取 Pyodide 并写入运行时缓存）
await fill101();
log("ONLINE_101 " + (await navText(/1-01/)));
await master103();
await master106();
phase = "online-pyodide";
await run112("ONLINE_112", pyReference, "列表收齐");

const cacheInfo = await page.evaluate(async () => {
  const names = await caches.keys();
  const urls = [];
  for (const n of names) {
    const cache = await caches.open(n);
    for (const req of await cache.keys()) urls.push(req.url);
  }
  return { names, urls };
});
log("CACHE_KEYS " + JSON.stringify(cacheInfo.names));
log("CACHED_TOTAL " + cacheInfo.urls.length);
log("CACHED_PYODIDE " + cacheInfo.urls.filter((u) => u.includes("/pyodide/")).length);
log("CACHED_SQLJS " + cacheInfo.urls.filter((u) => u.includes("/sqljs/")).length);

// 3. 断网重开，重新进入 1-12 并再跑一次判题
phase = "offline";
await ctx.setOffline(true);
let reloadOk = false;
try {
  await page.reload({ waitUntil: "domcontentloaded", timeout: 20000 });
  await page.waitForTimeout(1200);
  reloadOk = (await bodyText()).includes("清澜助手");
} catch (e) {
  log("OFFLINE_RELOAD_ERROR " + String(e).split("\n")[0]);
}
log("OFFLINE_RELOAD_RENDER " + reloadOk);
log("OFFLINE_101_NAV " + (await navText(/1-01/).catch(() => "n/a")));
log("OFFLINE_103_NAV " + (await navText(/1-03/).catch(() => "n/a")));
log("OFFLINE_106_NAV " + (await navText(/1-06/).catch(() => "n/a")));
// 先交一段错误代码：只有断网时 Python 仍能判题，反馈才会变成「返回结果不符合要求」。
await run112("OFFLINE_112_WRONG", "result = []\n", "返回结果不符合要求");
await run112("OFFLINE_112", pyReference, "列表收齐");
log("OFFLINE_CONSOLE_ERRORS " + JSON.stringify(errors.slice(0, 10)));
log("CONSOLE_CLEAN " + (errors.length === 0 ? "yes" : "no"));

await ctx.setOffline(false);
fs.writeFileSync(outFile, lines.join("\n") + "\n");
await browser.close();
