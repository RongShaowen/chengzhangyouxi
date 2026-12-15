import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const navText = async (name) => (await page.getByRole("button", { name }).first().innerText()).replace(/\s+/g, " ");

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.evaluate(() => indexedDB.deleteDatabase("keyval-store"));
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("button", { name: /先问律所/ }).click();
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await page.getByRole("button", { name: /先写成谁/ }).click();
await page.getByRole("button", { name: "先写成谁、场景、要完成什么和怎样算完成" }).click();
const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
for (let i = 0; i < 4; i++) await page.locator("#f-" + ["who","situation","goal","done"][i]).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(400);

await page.getByRole("button", { name: /1-03/ }).click();
await page.waitForTimeout(300);
const refSql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";
await page.locator("textarea.code").fill(refSql);
const areas = page.locator("main textarea");
const n = await areas.count();

async function submitLim(text, label, shot) {
  await areas.nth(1).fill(text);
  for (let i = 2; i < n; i++) await areas.nth(i).fill(text);
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(800);
  console.log(label + " " + await navText(/1-03/));
  if (shot) await page.screenshot({ path: shot, fullPage: true });
}
await submitLim("不能证明所有律所都要按钮，今天天气不错的导出，因为三行只来自两家律所", "LIM1", "/project/app/screenshot-writing-topic-lim1.png");
await submitLim("不能证明所有律所都要按钮，随便写一句律所，所以这些行只来自部分律所", "LIM2", "/project/app/screenshot-writing-topic-lim2.png");
await submitLim("不能证明所有律所都要按钮，今天天气不错的点击，这只说明这一周有导出点击", "LIM3", "/project/app/screenshot-writing-topic-lim3.png");
await submitLim("不能证明所有律所都要按钮，今天天气不错按钮，三行只来自两家律所", "LIM4", "/project/app/screenshot-writing-topic-lim4.png");
await submitLim("不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件", "LIM_SHORT_ONLY_SHOWS", "/project/app/screenshot-writing-topic-lim-short6.png");
await submitLim("不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。", "LIM_QUERY_ONLY_SHOWS", "/project/app/screenshot-writing-topic-lim-short7.png");
await submitLim("不能证明所有律所都要按钮，因为三行只来自两家律所。", "LIM_SHORT_REASON", "/project/app/screenshot-writing-topic-lim-short.png");
const goodLim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
await areas.nth(1).fill(goodLim);
await areas.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
await areas.nth(3).fill("三行只来自两家律所");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await page.waitForTimeout(800);
console.log("LIM_GOOD " + await navText(/1-03/));

await page.getByRole("button", { name: /1-06/ }).click();
await page.waitForTimeout(300);
const eAreas = page.locator("main textarea");
const en = await eAreas.count();
async function submitEssay(text, excerpts, label, shot) {
  await page.locator("textarea.essay").fill(text);
  for (let i = 1; i < en; i++) await eAreas.nth(i).fill(excerpts ? excerpts[i - 1] || text : text);
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(400);
  console.log(label + " " + await navText(/1-06/));
  if (shot) await page.screenshot({ path: shot, fullPage: true });
}
await submitEssay("接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果", null, "ESSAY1", "/project/app/screenshot-writing-topic-essay1.png");
await submitEssay("接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。", [
  "接待律师要把导出咨询记录交给主办律师核对",
  "抽查时导出的内容是咨询记录",
  "假设是当事人需要这些记录",
  "验证办法是查看这些会话是否包含咨询记录",
], "ESSAY_VERIFY_CONTENT", "/project/app/screenshot-writing-topic-essay-verify.png");
const prevGood = "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。";
await submitEssay(prevGood, [
  "接待律师要把导出咨询记录交给主办律师核对",
  "抽查时导出的内容是咨询记录",
  "假设是当事人需要这些记录",
  "验证办法是查看这些请求里是否包含咨询记录",
], "ESSAY_PREVIOUS_GOOD", "/project/app/screenshot-writing-topic-essay-prev-good.png");
console.log("ESSAY_PREVIOUS_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
const essayGood = "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。";
await submitEssay(essayGood, [
  "接待律师要把咨询记录导出来",
  "抽查导出内容是咨询记录",
  "检索没取到导出说明",
  "验证办法是看失败会话检索结果",
], "ESSAY_GOOD", null);
console.log(errors.length ? "CONSOLE_ERRORS " + errors.join(" | ") : "CONSOLE_CLEAN");
await browser.close();
