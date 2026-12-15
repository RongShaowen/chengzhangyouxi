import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const content = JSON.parse(readFileSync(join(root, "src/content/slice.json"), "utf8"));

async function seedProgress(page, patch) {
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded" });
  await page.evaluate(async (patch) => {
    const KEY = "qinglan-pm-stage1-progress";
    const openDb = () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("keyval-store", 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("keyval")) db.createObjectStore("keyval");
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    const base = {
      version: 1,
      company: "清澜科技",
      product: "清澜助手",
      metrics: { users: 1200, revenue: 8, trust: 60, morale: 65, techDebt: 30, cash: 18 },
      firstDecisionDone: true,
      firstDecisionChoice: "ask_firm",
      diagnosticDone: true,
      diagnosticDraft: {},
      reviewDone: false,
      reviewDraft: {},
      levels: {
        "1-01": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
        "1-03": { status: "open", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 0, unlockedLevel: 0, highestViewed: 0, usedHint3: false } },
        "1-06": { status: "locked", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 0, unlockedLevel: 0, highestViewed: 0, usedHint3: false } },
        "1-12": { status: "locked", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 0, unlockedLevel: 0, highestViewed: 0, usedHint3: false } },
      },
      currentScreen: "1-03",
      updatedAt: new Date().toISOString(),
    };
    const merged = { ...base, ...patch, levels: { ...base.levels, ...(patch.levels || {}) } };
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("keyval", "readwrite");
      tx.objectStore("keyval").put(merged, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }, patch);
  await page.reload({ waitUntil: "networkidle" });
}

const browser = await chromium.launch({ headless: true });
const log = (s) => console.log(s);
const errors = [];
const track = (page) => {
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
};

const ctx = await browser.newContext();
await ctx.addInitScript(() => {
  navigator.serviceWorker?.getRegistrations?.().then((rs) => rs.forEach((r) => r.unregister()));
  caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k))));
});

const page103 = await ctx.newPage();
track(page103);
await seedProgress(page103, { currentScreen: "1-03" });
await page103.getByRole("button", { name: /1-03/ }).click();
await page103.waitForTimeout(500);
const refSql = content.levels["1-03"].referenceSql;
await page103.locator("textarea.code").fill(refSql);
const lim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
await page103.locator("textarea").nth(1).fill(lim);
const evid = page103.locator('textarea[placeholder*="摘出"]');
for (let i = 0; i < await evid.count(); i++) {
  await evid.nth(i).fill("不能。这只说明这一周有点击导出咨询记录的事件");
}
await page103.getByRole("button", { name: /提交查询与说明/ }).click();
await page103.waitForTimeout(1500);
let body = await page103.locator("body").innerText();
const mastered103 = body.includes("查询正确，局限说明也按量表交了");
const badAvg = body.includes("量表均分 0.00");
log("1-03_DEFAULT_SCORE_MASTERED " + mastered103);
log("1-03_BAD_AVG_ZERO " + badAvg);
await page103.screenshot({ path: join(root, "screenshot-103.png"), fullPage: true });

const page103b = await ctx.newPage();
track(page103b);
await seedProgress(page103b, { currentScreen: "1-03" });
await page103b.getByRole("button", { name: /1-03/ }).click();
await page103b.locator("textarea.code").fill(refSql);
await page103b.getByRole("button", { name: /提交查询与说明/ }).click();
await page103b.waitForTimeout(1500);
body = await page103b.locator("body").innerText();
const queryOnlyBlocked = body.includes("局限说明未达标");
const queryOnlyMastered = body.includes("查询正确，局限说明也按量表交了");
log("1-03_QUERY_ONLY_BLOCKED " + queryOnlyBlocked);
log("1-03_QUERY_ONLY_MASTERED " + queryOnlyMastered);
await page103b.screenshot({ path: join(root, "screenshot-103-query-only.png"), fullPage: true });

const page112 = await ctx.newPage();
track(page112);
const pyReqs = [];
page112.on("request", (req) => { if (req.url().includes("pyodide") || req.url().includes("python-worker")) pyReqs.push("REQ " + req.url()); });
page112.on("response", (res) => { if (res.url().includes("pyodide") || res.url().includes("python-worker")) pyReqs.push(res.status() + " " + res.headers()["content-type"] + " " + res.url()); });
await seedProgress(page112, {
  currentScreen: "1-12",
  levels: {
    "1-01": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
    "1-03": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
    "1-06": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
    "1-12": { status: "open", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 0, unlockedLevel: 0, highestViewed: 0, usedHint3: false } },
  },
});
await page112.getByRole("button", { name: /1-12/ }).click();
await page112.waitForTimeout(500);

const level = content.levels["1-12"];
const starterPrefix = level.starter.split("def organize_feedback")[0];
const refCode = starterPrefix + level.reference + "\nresult = organize_feedback(items)\n";
await page112.locator("textarea.code").fill(refCode);
const statusBefore = await page112.locator("p.status-text").innerText().catch(() => "");
await page112.getByRole("button", { name: /运行并判定/ }).click();
try {
  await page112.waitForFunction(() => {
    const t = document.body.innerText;
    return t.includes("列表收齐 5 条") || t.includes("不符合要求") || t.includes("程序报错") || t.includes("运行超时") || t.includes("正在准备 Python");
  }, null, { timeout: 180000 });
  await page112.waitForFunction(() => {
    const t = document.body.innerText;
    return t.includes("列表收齐 5 条") || t.includes("不符合要求") || t.includes("程序报错") || t.includes("运行超时");
  }, null, { timeout: 180000 });
} catch (e) {
  log("1-12_PYODIDE_WAIT " + (e && e.message ? e.message : String(e)));
}
await page112.waitForTimeout(500);
const statusAfter = await page112.locator("p.status-text").innerText().catch(() => "");
const feedback = await page112.locator(".feedback").innerText().catch(() => "");
log("1-12_STATUS " + JSON.stringify(statusAfter));
log("1-12_FEEDBACK " + JSON.stringify(feedback).slice(0, 300));
const refPass = feedback.includes("列表收齐 5 条");
log("1-12_PYODIDE_REF_PASS " + refPass);
const localHits = pyReqs.filter((u) => /127\.0\.0\.1:5173\/(pyodide|python-worker)/.test(u) || u.includes("/pyodide/") || u.includes("python-worker"));
log("1-12_PYODIDE_LOCAL_OK " + localHits.some((u) => u.startsWith("200") || u.startsWith("REQ")));
for (const r of pyReqs.slice(0, 15)) log("  " + r);
await page112.screenshot({ path: join(root, "screenshot-112-ref.png"), fullPage: true });

const wrongCode = starterPrefix + level.wrong[0] + "\nresult = organize_feedback(items)\n";
await page112.locator("textarea.code").fill(wrongCode);
await page112.getByRole("button", { name: /运行并判定/ }).click();
try {
  await page112.waitForFunction(() => {
    const nodes = [...document.querySelectorAll(".feedback")];
    return nodes.some((n) => n.innerText.includes("不符合要求") || n.innerText.includes("请检查三类字段"));
  }, null, { timeout: 60000 });
} catch (e) {
  log("1-12_WRONG_WAIT " + (e && e.message ? e.message : String(e)));
}
const feedback2 = await page112.locator(".feedback").innerText().catch(() => "");
const wrongRejected = feedback2.includes("不符合要求") || feedback2.includes("请检查三类字段");
const wrongAccepted = feedback2.includes("列表收齐 5 条");
log("1-12_WRONG_FEEDBACK " + JSON.stringify(feedback2).slice(0, 300));
log("1-12_PYODIDE_WRONG_REJECTED " + (wrongRejected && !wrongAccepted));
await page112.screenshot({ path: join(root, "screenshot-112-wrong.png"), fullPage: true });

if (errors.length) { log("CONSOLE_ERRORS"); errors.forEach((e) => log(e)); } else log("CONSOLE_CLEAN");
const ok = mastered103 && !badAvg && queryOnlyBlocked && !queryOnlyMastered && refPass && wrongRejected && !wrongAccepted;
log("SMOKE_FIX_OK " + ok);
await browser.close();
process.exitCode = ok ? 0 : 2;
