import { chromium } from "playwright";
import fs from "node:fs";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

const lines = [];
const log = (s) => { console.log(s); lines.push(s); };
const navText = async (name) => (await page.getByRole("button", { name }).first().innerText()).replace(/\s+/g, " ");

async function wipe() {
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await new Promise((res) => {
      const r = indexedDB.deleteDatabase("keyval-store");
      r.onsuccess = () => res();
      r.onerror = () => res();
      r.onblocked = () => res();
    });
  });
  await page.waitForTimeout(200);
  await page.reload({ waitUntil: "networkidle" });
}

async function master101() {
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await page.waitForTimeout(200);
  await page.getByRole("button", { name: /先写成谁/ }).click();
  const handling = page.getByRole("button", { name: "先写成谁、场景、要完成什么和怎样算完成" });
  if (await handling.count()) await handling.click();
  const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
  for (let i = 0; i < 4; i++) await page.locator("#f-" + ["who", "situation", "goal", "done"][i]).fill(mainGood[i]);
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await page.waitForTimeout(600);
}

async function startFresh() {
  for (let attempt = 0; attempt < 4; attempt++) {
    await wipe();
    await master101();
    const btn = page.getByRole("button", { name: /1-03/ }).first();
    if (await btn.count() && !(await btn.isDisabled())) return;
  }
  throw new Error("1-03 stayed locked");
}

const refSql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";

async function master103ViaRetry() {
  await page.getByRole("button", { name: /1-03/ }).click();
  await page.waitForTimeout(300);
  await page.locator("textarea.code").fill(refSql);
  const areas = page.locator("main textarea");
  await areas.nth(1).fill("今天天气不错");
  await areas.nth(2).fill("今天天气不错");
  await areas.nth(3).fill("今天天气不错");
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: /开始变体重试/ }).click();
  await page.waitForTimeout(500);
  const body = await page.locator("body").innerText();
  const title = (body.match(/1-03 重试 · 变体：([^\n]+)/) || [])[1] || "";
  const isA = title.includes("换日期范围");
  const sql = isA
    ? "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-02-16' AND day <= '2026-02-22';"
    : "SELECT event_id, firm_id FROM events WHERE event_name = 'download_case_material' AND day >= '2026-03-09' AND day <= '2026-03-15';";
  const lim = isA
    ? "不能。这只说明上上周有点击导出咨询记录的事件。这四行来自 f2、f6、f8 三家律所，而且没有说明提出按钮的律所要拿导出结果做什么。"
    : "不能。这只说明这一周有点击下载案件材料的事件。这三行来自 f2、f4 两家律所，而且没有说明提出下载的律所要拿案件材料做什么。";
  const ev1 = isA ? "不能。这只说明上上周有点击导出咨询记录的事件" : "不能。这只说明这一周有点击下载案件材料的事件";
  const ev2 = isA ? "这四行来自 f2、f6、f8 三家律所" : "这三行来自 f2、f4 两家律所";
  await page.locator("textarea.code").fill(sql);
  const areas2 = page.locator("main textarea");
  await areas2.nth(1).fill(lim);
  await areas2.nth(2).fill(ev1);
  await areas2.nth(3).fill(ev2);
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(800);
  log("103_READY " + await navText(/1-03/));
}

async function fail106AndStartRetry() {
  await page.getByRole("button", { name: /1-06/ }).click();
  await page.waitForTimeout(300);
  const body = await page.locator("body").innerText();
  log("106_FIRST_ENTRY " + (body.includes("重试 · 变体") ? "VARIANT" : "MAIN"));
  await page.locator("textarea.essay").fill("今天天气不错");
  const areas = page.locator("main textarea");
  const n = await areas.count();
  for (let i = 1; i < n; i++) await areas.nth(i).fill("今天天气不错");
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: /开始变体重试/ }).click();
  await page.waitForTimeout(500);
  const body2 = await page.locator("body").innerText();
  const title = (body2.match(/1-06 重试 · 变体：([^\n]+)/) || [])[1] || "UNKNOWN";
  log("106_VARIANT " + title.trim());
  await page.screenshot({ path: "/project/app/screenshot-fix-variant-writing-entry.png", fullPage: true });
  return title.trim();
}

async function submitEssay(essay, tag, shot) {
  await page.locator("textarea.essay").fill(essay);
  const areas = page.locator("main textarea");
  const n = await areas.count();
  const ev = essay.slice(0, Math.min(18, essay.length));
  for (let i = 1; i < n; i++) await areas.nth(i).fill(ev);
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(800);
  const status = await navText(/1-06/);
  log(tag + " " + status);
  if (shot) await page.screenshot({ path: shot, fullPage: true });
  const body = await page.locator("body").innerText();
  const fbLine = body.split("\n").find((x) => x.includes("错在哪")) || "";
  if (fbLine) log(tag + "_FB " + fbLine.slice(0, 120));
  return status;
}

const progressStack =
  "接待律师 委托进度。抽查进度。假设检索没有取到进度。验证办法查看检索结果";
const progressWeather =
  "接待律师在委托进度。抽查一组进度。假设检索没有取到进度记录。验证办法查看天气不错检索结果";
const followupStack =
  "接待律师 重复追问。抽查重复追问。假设回复没有带上前文。验证办法查看重复追问的会话";
const followupWeather =
  "接待律师 重复追问。抽查重复追问。假设回复没有带上前文。验证办法查看天气不错重复追问的会话";
const progressGood =
  "接待律师在当事人询问委托进度时，要用助手查出这份委托现在的进度再告诉当事人。抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
const followupGood =
  "接待律师面对同一位当事人重复追问同一件事时，要得到接上前次内容的说明。抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";

const seen = { A: false, B: false };

for (let attempt = 0; attempt < 8 && (!seen.A || !seen.B); attempt++) {
  await startFresh();
  await master103ViaRetry();
  const title = await fail106AndStartRetry();
  const isA = title.includes("委托进度");
  const isB = title.includes("重复追问");
  if (isA && !seen.A) {
    log("TEST_VARIANT_A attempt=" + attempt);
    await submitEssay(progressStack, "A_STACK", "/project/app/screenshot-fix-variant-writing-a-stack.png");
    await submitEssay(progressWeather, "A_WEATHER", "/project/app/screenshot-fix-variant-writing-a-weather.png");
    await submitEssay(progressGood, "A_GOOD", "/project/app/screenshot-fix-variant-writing-a-good.png");
    seen.A = true;
  } else if (isB && !seen.B) {
    log("TEST_VARIANT_B attempt=" + attempt);
    await submitEssay(followupStack, "B_STACK", "/project/app/screenshot-fix-variant-writing-b-stack.png");
    await submitEssay(followupWeather, "B_WEATHER", "/project/app/screenshot-fix-variant-writing-b-weather.png");
    await submitEssay(followupGood, "B_GOOD", "/project/app/screenshot-fix-variant-writing-b-good.png");
    seen.B = true;
  } else {
    log("SKIP_ALREADY_SEEN " + title);
  }
}

log("SEEN_A " + seen.A);
log("SEEN_B " + seen.B);
log("CONSOLE_ERRORS " + (errors.length ? errors.join(" | ") : "NONE"));

fs.writeFileSync("/project/app/browser-fix-retry-variant-writing-output.txt", lines.join("\n") + "\n");
await browser.close();
if (!seen.A || !seen.B) process.exit(2);
