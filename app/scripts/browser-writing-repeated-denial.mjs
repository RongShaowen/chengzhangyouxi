import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const navText = async (name) => (await page.getByRole("button", { name }).first().innerText()).replace(/\s+/g, " ");

async function startOnce() {
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await new Promise((res) => { const r = indexedDB.deleteDatabase("keyval-store"); r.onsuccess = () => res(); r.onerror = () => res(); r.onblocked = () => res(); });
  });
  await page.waitForTimeout(200);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /先写成谁/ }).click();
  const handling = page.getByRole("button", { name: "先写成谁、场景、要完成什么和怎样算完成" });
  if (await handling.count()) await handling.click();
  const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
  for (let i = 0; i < 4; i++) await page.locator("#f-" + ["who","situation","goal","done"][i]).fill(mainGood[i]);
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await page.waitForTimeout(600);
}

async function start() {
  for (let attempt = 0; attempt < 4; attempt++) {
    await startOnce();
    const btn = page.getByRole("button", { name: /1-03/ }).first();
    if (await btn.count() && !(await btn.isDisabled())) return;
  }
  throw new Error("1-03 stayed locked after fresh progress");
}

const refSql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";

async function lim(text, label, shot, evidence) {
  await start();
  await page.getByRole("button", { name: /1-03/ }).click();
  await page.waitForTimeout(300);
  await page.locator("textarea.code").fill(refSql);
  const areas = page.locator("main textarea");
  const n = await areas.count();
  await areas.nth(1).fill(text);
  for (let i = 2; i < n; i++) await areas.nth(i).fill(evidence ? (evidence[i - 2] || text) : text);
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(800);
  console.log(label + " " + await navText(/1-03/));
  if (shot) await page.screenshot({ path: shot, fullPage: true });
}

await lim("不能证明所有律所都要按钮，无法证明所有律所，因为三行只来自两家律所", "REPEAT1", "/project/app/screenshot-writing-repeated-denial-lim1.png");
await lim("不能证明所有律所都要按钮，无法证明所有律所，这只说明这一周有导出点击", "REPEAT2", "/project/app/screenshot-writing-repeated-denial-lim2.png");
await lim("不能证明所有律所都要按钮，不能证明所有律所都要按钮，因为三行只来自两家律所", "REPEAT3", "/project/app/screenshot-writing-repeated-denial-lim3.png");
await lim("不能证明所有律所都要按钮，而且无法证明所有律所，因为三行只来自两家律所", "REPEAT4", "/project/app/screenshot-writing-repeated-denial-lim4.png");
await lim("不能证明所有律所都要按钮，而且三行只来自两家律所。", "CONNECTOR_ROWS", "/project/app/screenshot-writing-repeated-denial-connector-rows.png");
await lim("不能证明所有律所都要按钮，没有说明结果，因为三行只来自两家律所", "EMPTY1", "/project/app/screenshot-writing-repeated-denial-empty1.png");
await lim("不能证明所有律所都要按钮，而且不能，因为三行只来自两家律所", "BARE1", "/project/app/screenshot-writing-repeated-denial-bare1.png");
await lim("不能证明所有律所都要按钮，而且今天天气不错，因为三行只来自两家律所", "CONNECTOR1", "/project/app/screenshot-writing-repeated-denial-connector1.png");
await lim("不能证明所有律所都要按钮，今天天气不错的导出，因为三行只来自两家律所", "TOPIC1", "/project/app/screenshot-writing-repeated-denial-topic1.png");
await lim("不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件", "LIM_SHORT_ONLY_SHOWS", "/project/app/screenshot-writing-repeated-denial-lim-short6.png");
await lim("不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。", "LIM_QUERY_ONLY_SHOWS", "/project/app/screenshot-writing-repeated-denial-lim-short7.png");
await lim("不能证明所有律所都要按钮，因为三行只来自两家律所。", "LIM_SHORT_REASON", "/project/app/screenshot-writing-repeated-denial-lim-short.png");
await lim(
  "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  "LIM_GOOD",
  "/project/app/screenshot-writing-repeated-denial-lim-good.png",
  ["不能。这只说明这一周有点击导出咨询记录的事件", "三行只来自两家律所"],
);

async function essay(text, label, shot, excerpts) {
  await start();
  await page.getByRole("button", { name: /1-03/ }).click();
  await page.waitForTimeout(300);
  await page.locator("textarea.code").fill(refSql);
  const areas = page.locator("main textarea");
  const n = await areas.count();
  const goodLim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
  await areas.nth(1).fill(goodLim);
  if (n > 2) await areas.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
  if (n > 3) await areas.nth(3).fill("三行只来自两家律所");
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: /1-06/ }).click();
  await page.waitForTimeout(300);
  await page.locator("textarea.essay").fill(text);
  const eAreas = page.locator("main textarea");
  const en = await eAreas.count();
  for (let i = 1; i < en; i++) await eAreas.nth(i).fill(excerpts ? excerpts[i - 1] || text : text);
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(500);
  console.log(label + " " + await navText(/1-06/));
  if (shot) await page.screenshot({ path: shot, fullPage: true });
}

await essay("接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果", "ESSAY_WEATHER", "/project/app/screenshot-writing-repeated-denial-essay-weather.png");
await essay("接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果", "ESSAY_SHORT_VERIFY", "/project/app/screenshot-writing-repeated-denial-essay-short-verify.png");
await essay("接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。", "ESSAY_VERIFY_CONTENT", "/project/app/screenshot-writing-repeated-denial-essay-verify.png", [
  "接待律师要把导出咨询记录交给主办律师核对",
  "抽查时导出的内容是咨询记录",
  "假设是当事人需要这些记录",
  "验证办法是查看这些会话是否包含咨询记录",
]);
await essay("接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。", "ESSAY_PREVIOUS_GOOD", "/project/app/screenshot-writing-repeated-denial-essay-prev-good.png", [
  "接待律师要把导出咨询记录交给主办律师核对",
  "抽查时导出的内容是咨询记录",
  "假设是当事人需要这些记录",
  "验证办法是查看这些请求里是否包含咨询记录",
]);
console.log(errors.length ? "CONSOLE_ERRORS " + errors.join(" | ") : "CONSOLE_CLEAN");
await browser.close();
