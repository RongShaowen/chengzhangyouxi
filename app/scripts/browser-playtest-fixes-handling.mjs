import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

async function fresh() {
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
  await page.evaluate(() => indexedDB.deleteDatabase("keyval-store"));
  await page.reload({ waitUntil: "networkidle" });
}
const navText = async (re) => (await page.getByRole("button", { name: re }).first().innerText()).replace(/\s+/g, " ");

await fresh();
await page.getByRole("button", { name: /先问律所/ }).click();
await page.waitForTimeout(300);
// leave diagnostic without finishing
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await page.waitForTimeout(300);
const body1 = await page.locator("body").innerText();
console.log("P8_NAV " + await navText(/诊断测验/));
console.log("P8_BACK_DONE_CLAIM " + body1.includes("诊断测验已完成（或已保存进度）"));
console.log("P8_LEFT_SAVED " + body1.includes("诊断测验已离开，进度已保存"));
await page.screenshot({ path: "/project/app/screenshot-p8-diagnostic-left.png", fullPage: true });

// diagnostic wrong answers
await page.getByRole("button", { name: /诊断测验/ }).click();
await page.waitForTimeout(300);
await page.locator("#d-D0-S1").fill("SELECT user_id FROM events;");
await page.locator("#d-D0-S1").locator("xpath=following::button[contains(., '运行并判定')][1]").click();
await page.waitForTimeout(800);
console.log("P7_S1 " + JSON.stringify((await page.locator("#ds-D0-S1").innerText()).replace(/\s+/g, " ")));
await page.locator("#d-D0-S2").fill("SELECT COUNT(*) FROM events WHERE event_name = 'ask';");
await page.locator("#d-D0-S2").locator("xpath=following::button[contains(., '运行并判定')][1]").click();
await page.waitForTimeout(800);
console.log("P7_S2 " + JSON.stringify((await page.locator("#ds-D0-S2").innerText()).replace(/\s+/g, " ")));
const pyCard = page.locator("div.card").filter({ has: page.getByRole("heading", { name: "D0-P2" }) });
await pyCard.getByRole("button", { name: /运行并判定/ }).click();
await page.waitForTimeout(15000);
console.log("P7_P2 " + JSON.stringify((await pyCard.locator(".status-text").innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-p7-diagnostic-feedback.png", fullPage: true });

// master 1-01
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await page.waitForTimeout(200);
await page.getByRole("button", { name: /先写成谁/ }).click();
await page.getByRole("button", { name: "先写成谁、场景、要完成什么和怎样算完成" }).click();
const mainGood = ["律所接待律师", "要把上周咨询记录交给主办律师核对时", "拿到约定范围内的咨询记录", "抽查时导出内容是咨询记录而不是收费说明"];
for (let i = 0; i < 4; i++) await page.locator("#f-" + ["who","situation","goal","done"][i]).fill(mainGood[i]);
await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
await page.waitForTimeout(400);
console.log("P1_GOOD_101 " + await navText(/1-01/));

await page.getByRole("button", { name: /1-03/ }).click();
await page.waitForTimeout(300);
const refSql = "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';";
await page.locator("textarea.code").fill(refSql);
const lim = page.locator("textarea").nth(1);
await lim.fill("今天天气不错");
const limEvs = page.locator("textarea").filter({ hasNot: page.locator("xpath=.") });
// fill evidence textareas: all textareas except sql and limitation
const areas = page.locator("main textarea");
const n = await areas.count();
console.log("TEXTAREAS " + n);
for (let i = 2; i < n; i++) await areas.nth(i).fill("今天天气不错");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await page.waitForTimeout(800);
console.log("P2_WEATHER_NAV " + await navText(/1-03/));
console.log("P2_WEATHER_106 " + await navText(/1-06/));
console.log("P2_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-p2-weather.png", fullPage: true });

const goodLim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
await lim.fill(goodLim);
await areas.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
await areas.nth(3).fill("三行只来自两家律所");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await page.waitForTimeout(800);
console.log("P2_GOOD_NAV " + await navText(/1-03/));
console.log("P2_GOOD_106 " + await navText(/1-06/));

// 375 table
await page.setViewportSize({ width: 375, height: 800 });
await page.getByRole("button", { name: /1-03/ }).click();
await page.waitForTimeout(300);
const dateInfo = await page.evaluate(() => {
  const wrap = document.querySelector(".events-table");
  const cells = [...document.querySelectorAll(".events-table td")].map((td) => td.textContent);
  const date = [...document.querySelectorAll(".events-table td")].find((td) => (td.textContent || "").startsWith("2026-03-02"));
  const wr = wrap.getBoundingClientRect();
  const dr = date.getBoundingClientRect();
  return {
    cells,
    wrapScrollWidth: wrap.scrollWidth,
    wrapClientWidth: wrap.clientWidth,
    dateText: date.textContent,
    dateRight: Math.round(dr.right),
    wrapRight: Math.round(wr.right),
    dateFullyInWrap: dr.right <= wr.right + 1 && dr.left >= wr.left - 1,
    hint: document.querySelector(".table-scroll-hint")?.textContent || "",
    hintDisplay: getComputedStyle(document.querySelector(".table-scroll-hint")).display,
  };
});
console.log("P6_375 " + JSON.stringify(dateInfo));
await page.screenshot({ path: "/project/app/screenshot-p6-375.png", fullPage: true });
await page.evaluate(() => { document.querySelector(".events-table").scrollLeft = 999; });
await page.screenshot({ path: "/project/app/screenshot-p6-375-scrolled.png" });
const afterScroll = await page.evaluate(() => {
  const wrap = document.querySelector(".events-table");
  const date = [...document.querySelectorAll(".events-table td")].find((td) => (td.textContent || "").startsWith("2026-03-02"));
  const wr = wrap.getBoundingClientRect();
  const dr = date.getBoundingClientRect();
  return { scrollLeft: wrap.scrollLeft, dateFullyInWrap: dr.right <= wr.right + 1 && dr.left >= wr.left - 1, dateText: date.textContent };
});
console.log("P6_375_SCROLLED " + JSON.stringify(afterScroll));

await page.setViewportSize({ width: 1280, height: 900 });
await page.waitForTimeout(200);
const desk = await page.evaluate(() => {
  const wrap = document.querySelector(".events-table");
  const date = [...document.querySelectorAll(".events-table td")].find((td) => (td.textContent || "").startsWith("2026-03-02"));
  const wr = wrap.getBoundingClientRect();
  const dr = date.getBoundingClientRect();
  return { dateFullyInWrap: dr.right <= wr.right + 1 && dr.left >= wr.left - 1, overflow: wrap.scrollWidth > wrap.clientWidth + 1 };
});
console.log("P6_DESKTOP " + JSON.stringify(desk));
await page.screenshot({ path: "/project/app/screenshot-p6-desktop.png", fullPage: true });

// hint 3 after mastered
const trustBefore = await page.locator("body").innerText();
const trustMatch = trustBefore.match(/信任\s*(\d+)/);
console.log("TRUST_BEFORE_HINT3 " + (trustMatch && trustMatch[1]));
// open hints
for (const name of [/打开提示 1/, /打开提示 2/, /打开提示 3/]) {
  const b = page.getByRole("button", { name });
  if (await b.count()) {
    await b.first().click();
    await page.waitForTimeout(200);
  }
}
await page.locator("textarea.code").fill(refSql);
await page.locator("textarea").nth(1).fill(goodLim);
const areas2 = page.locator("main textarea");
await areas2.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
await areas2.nth(3).fill("三行只来自两家律所");
await page.getByRole("button", { name: /提交查询与说明/ }).click();
await page.waitForTimeout(800);
const afterHint = await page.locator("body").innerText();
console.log("P5_NAV " + await navText(/1-03/));
console.log("P5_SUCCESS_SENTENCE " + afterHint.includes("查询正确，局限说明也按量表交了"));
console.log("P5_HINT3_REASON " + afterHint.includes("这一次用了提示 3"));
const trustAfter = afterHint.match(/信任\s*(\d+)/);
console.log("TRUST_AFTER_HINT3 " + (trustAfter && trustAfter[1]));
await page.screenshot({ path: "/project/app/screenshot-p5-hint3.png", fullPage: true });

// 1-06
await page.getByRole("button", { name: /1-06/ }).click();
await page.waitForTimeout(300);
await page.locator("textarea.essay").fill("随便写一句测试。");
const eAreas = page.locator("main textarea");
const en = await eAreas.count();
for (let i = 1; i < en; i++) await eAreas.nth(i).fill("随便写一句测试");
await page.getByRole("button", { name: /提交作文与自评/ }).click();
await page.waitForTimeout(400);
console.log("P3_NONSENSE_NAV " + await navText(/1-06/));
console.log("P3_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));
await page.screenshot({ path: "/project/app/screenshot-p3-nonsense.png", fullPage: true });

for (let i = 1; i < en; i++) await eAreas.nth(i).fill("见正文");
await page.getByRole("button", { name: /提交作文与自评/ }).click();
await page.waitForTimeout(400);
const p4 = (await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ");
console.log("P4_FEEDBACK " + JSON.stringify(p4));
console.log("P4_HAS_INTERNAL " + /audience|no_fact|hypothesis/.test(p4));
await page.screenshot({ path: "/project/app/screenshot-p4-labels.png", fullPage: true });

const essayGood = "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。";
await page.locator("textarea.essay").fill(essayGood);
await eAreas.nth(1).fill("接待律师要把咨询记录导出来");
await eAreas.nth(2).fill("抽查导出内容是咨询记录");
await eAreas.nth(3).fill("检索没取到导出说明");
await eAreas.nth(4).fill("验证办法是看失败会话检索结果");
await page.getByRole("button", { name: /提交作文与自评/ }).click();
await page.waitForTimeout(400);
console.log("P3_GOOD_NAV " + await navText(/1-06/));
console.log("P3_GOOD_FEEDBACK " + JSON.stringify((await page.locator(".feedback").first().innerText()).replace(/\s+/g, " ")));

console.log(errors.length ? "CONSOLE_ERRORS " + errors.join(" | ") : "CONSOLE_CLEAN");
await browser.close();
