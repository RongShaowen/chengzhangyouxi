import { chromium } from "playwright";
const cases = [
  ["不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。", "LIM_QUERY_ONLY_SHOWS", "/project/app/screenshot-writing-cause-lim-short7.png"],
  ["不能证明所有律所都要按钮，因为三行只来自两家律所。", "LIM_SHORT_REASON", "/project/app/screenshot-writing-cause-lim-short.png"],
];
for (const [text, label, shot] of cases) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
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
  await areas.nth(1).fill(text);
  for (let i = 2; i < n; i++) await areas.nth(i).fill(text);
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(800);
  console.log(label + " " + await navText(/1-03/));
  await page.screenshot({ path: shot, fullPage: true });
  await browser.close();
}
