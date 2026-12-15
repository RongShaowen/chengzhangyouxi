import { chromium } from "playwright";

const BASE = "http://127.0.0.1:5173/";
const browser = await chromium.launch({ headless: true });
const log = (s) => console.log(s);
const errors = [];

async function freshPage() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    const ks = await caches.keys();
    await Promise.all(ks.map((k) => caches.delete(k)));
    indexedDB.deleteDatabase("keyval-store");
  });
  await page.reload({ waitUntil: "networkidle" });
  return page;
}

async function navEnabled(page, re) {
  const b = page.getByRole("button", { name: re }).first();
  return await b.isEnabled();
}
async function navText(page, re) {
  return (await page.getByRole("button", { name: re }).first().innerText()).replace(/\s+/g, " ");
}
async function mainText(page) {
  return (await page.locator("main").innerText()).replace(/\s+/g, " ");
}

async function toMain101(page) {
  await page.getByRole("button", { name: /先问律所/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /完成本段诊断/ }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /先写成谁/ }).click();
  await page.waitForTimeout(200);
}

async function fill101(page, f) {
  for (const k of ["who", "situation", "goal", "done"]) await page.locator("#f-" + k).fill(f[k]);
}
async function submit101(page) {
  await page.getByRole("button", { name: /提交改写与处理选择/ }).click();
  await page.waitForTimeout(400);
}

const good101 = {
  who: "律所接待律师",
  situation: "要把上周咨询记录交给主办律师核对时",
  goal: "拿到约定范围内的咨询记录",
  done: "抽查时导出内容是咨询记录而不是收费说明",
};

// ---- B1: aa ----
{
  const page = await freshPage();
  await toMain101(page);
  await fill101(page, { who: "aa", situation: "aa", goal: "aa", done: "aa" });
  await submit101(page);
  const t = await mainText(page);
  const mastered = t.includes("已记为掌握");
  const s103 = await navEnabled(page, /1-03/);
  const rev = await navEnabled(page, /复习回合/);
  log("B1_AA_MASTERED " + mastered);
  log("B1_AA_103_ENABLED " + s103);
  log("B1_AA_REVIEW_ENABLED " + rev);
  log("B1_AA_NAV_101 " + (await navText(page, /1-01/)));
  await page.screenshot({ path: "/project/app/screenshot-b1-aa.png", fullPage: true });

  // placeholder examples should master
  const p2 = await freshPage();
  await toMain101(p2);
  await fill101(p2, {
    who: "例如：律所接待律师",
    situation: "例如：要把上周咨询记录交给主办律师核对时",
    goal: "例如：拿到约定范围内的咨询记录",
    done: "例如：抽查时导出内容是咨询记录而不是收费说明",
  });
  await submit101(p2);
  const t2 = await mainText(p2);
  log("B1_PLACEHOLDER_MASTERED " + t2.includes("已记为掌握"));
  log("B1_PLACEHOLDER_103_ENABLED " + (await navEnabled(p2, /1-03/)));
}

// ---- B2: hint 3 then variant ----
{
  const page = await freshPage();
  await toMain101(page);
  await fill101(page, good101);
  await submit101(page); // submission 1 -> hint1 available
  // reset? good answer masters immediately. Use wrong answer first to unlock hints without mastering.
  // Start over with aa submissions to unlock hints.
}
{
  const page = await freshPage();
  await toMain101(page);
  await fill101(page, { who: "aa", situation: "aa", goal: "aa", done: "aa" });
  await submit101(page);
  await page.getByRole("button", { name: /^打开提示 1$/ }).click();
  await page.waitForTimeout(200);
  await submit101(page);
  await page.getByRole("button", { name: /^打开提示 2$/ }).click();
  await page.waitForTimeout(200);
  await submit101(page);
  const h3 = page.getByRole("button", { name: /^打开提示 3$/ });
  log("B2_HINT3_AVAILABLE " + (await h3.isEnabled()));
  await h3.click();
  await page.waitForTimeout(200);
  await fill101(page, good101);
  await submit101(page);
  const t = await mainText(page);
  log("B2_HINT3_GOOD_MAIN_MASTERED " + t.includes("已记为掌握。"));
  log("B2_HINT3_NOTE_SHOWN " + t.includes("这一次用了提示 3，不算掌握"));
  log("B2_103_STILL_LOCKED " + !(await navEnabled(page, /1-03/)));
  await page.screenshot({ path: "/project/app/screenshot-b2-hint3.png", fullPage: true });

  const retry = page.getByRole("button", { name: /开始变体重试/ });
  log("B2_RETRY_BUTTON " + (await retry.count()));
  await retry.click();
  await page.waitForTimeout(400);
  let t2 = await mainText(page);
  const m = t2.match(/1-01 重试 · 变体：(\S+)/);
  log("B2_VARIANT_SHOWN " + (m ? m[1] : "none"));
  await page.screenshot({ path: "/project/app/screenshot-b2-variant.png", fullPage: true });

  // aa on the variant must not master
  for (const k of ["who", "situation", "goal", "done"]) await page.locator("#r-" + k).fill("aa");
  await page.getByRole("button", { name: /提交变体重试/ }).click();
  await page.waitForTimeout(400);
  log("B2_VARIANT_AA_MASTERED " + (await navText(page, /1-01/)).includes("已掌握"));

  const variantId = m ? m[1] : "";
  const ans = variantId.includes("一键整理")
    ? { who: "接待律师", situation: "当事人交来材料之后", goal: "把案件材料按名称排好，让主办律师接着看", done: "抽查这类请求时，材料按约定方式排好" }
    : { who: "接待律师", situation: "在外面接待、不在办公室电脑前", goal: "回看这位当事人上次问过什么", done: "在手机上能打开该当事人此前的回复" };
  for (const k of ["who", "situation", "goal", "done"]) await page.locator("#r-" + k).fill(ans[k]);
  await page.getByRole("button", { name: /提交变体重试/ }).click();
  await page.waitForTimeout(500);
  const nav101 = await navText(page, /1-01/);
  log("B2_VARIANT_GOOD_NAV_101 " + nav101);
  log("B2_VARIANT_GOOD_MASTERED " + nav101.includes("已掌握"));
  log("B2_AFTER_VARIANT_103_ENABLED " + (await navEnabled(page, /1-03/)));
  log("B2_AFTER_VARIANT_REVIEW_ENABLED " + (await navEnabled(page, /复习回合/)));
  await page.screenshot({ path: "/project/app/screenshot-b2-variant-mastered.png", fullPage: true });

  // reload keeps mastery
  await page.reload({ waitUntil: "networkidle" });
  log("B2_RELOAD_NAV_101 " + (await navText(page, /1-01/)));
}

// ---- B3: prefix-only evidence on 1-06 ----
{
  const page = await freshPage();
  await toMain101(page);
  await fill101(page, good101);
  await submit101(page);
  await page.getByRole("button", { name: /1-03/ }).click();
  await page.waitForTimeout(300);
  await page.locator("textarea.code").fill("SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';");
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(1200);
  let t = await mainText(page);
  log("KEEP_103_QUERY_ONLY_NOT_MASTERED " + (t.includes("未掌握") && !t.includes("局限说明也按量表交了")));
  const lim = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
  const limArea = page.locator("textarea").nth(1);
  await limArea.fill(lim);
  const evid = page.locator('textarea[placeholder*="摘出"]');
  for (let i = 0; i < await evid.count(); i++) await evid.nth(i).fill("不能。这只说明这一周有点击导出咨询记录的事件，后面这句是编造的并不在说明中");
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(1200);
  t = await mainText(page);
  log("B3_103_PREFIX_EVIDENCE_MASTERED " + t.includes("局限说明也按量表交了"));
  await page.screenshot({ path: "/project/app/screenshot-b3-103-prefix.png", fullPage: true });
  for (let i = 0; i < await evid.count(); i++) await evid.nth(i).fill("这只说明这一周有点击导出咨询记录的事件");
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(1200);
  t = await mainText(page);
  log("B3_103_FULL_EVIDENCE_MASTERED " + t.includes("局限说明也按量表交了"));

  await page.getByRole("button", { name: /1-06/ }).click();
  await page.waitForTimeout(300);
  const essay = "谁：律所接待律师。场景：接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：答非所问来自检索没取到导出说明，验证办法是查看失败会话的检索结果。";
  await page.locator("textarea.essay").fill(essay);
  const ev6 = page.locator('textarea[placeholder*="摘出文中对应原文"]');
  const n6 = await ev6.count();
  for (let i = 0; i < n6; i++) await ev6.nth(i).fill("接待律师要把咨询记录导出来，后面这句是编造的并不在作文中");
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(400);
  t = await mainText(page);
  log("B3_106_PREFIX_EVIDENCE_MASTERED " + t.includes("自评满足掌握条件"));
  log("B3_106_112_ENABLED " + (await navEnabled(page, /1-12/)));
  await page.screenshot({ path: "/project/app/screenshot-b3-106-prefix.png", fullPage: true });
  for (let i = 0; i < n6; i++) await ev6.nth(i).fill("接待律师要把咨询记录导出来交给主办律师核对");
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(400);
  t = await mainText(page);
  log("B3_106_FULL_EVIDENCE_MASTERED " + t.includes("自评满足掌握条件"));
}

// ---- B4: review variant stuffing ----
{
  const page = await freshPage();
  await toMain101(page);
  await fill101(page, good101);
  await submit101(page);
  await page.getByRole("button", { name: /复习回合/ }).click();
  await page.waitForTimeout(400);
  let t = await mainText(page);
  const isB = t.includes("手机上看历史回复");
  log("B4_REVIEW_VARIANT " + (isB ? "B" : t.includes("一键整理") ? "A" : "?"));
  const areas = page.locator("main textarea");
  const stuff = isB ? ["aa", "手机", "历史", "xx"] : ["aa", "材料", "排序", "xx"];
  for (let i = 0; i < 4; i++) await areas.nth(i).fill(stuff[i]);
  await page.getByRole("button", { name: /提交复习/ }).click();
  await page.waitForTimeout(400);
  log("B4_STUFF_REVIEW_DONE " + (await navText(page, /复习回合/)).includes("已完成"));
  await page.screenshot({ path: "/project/app/screenshot-b4-review-stuff.png", fullPage: true });

  const good = isB
    ? ["接待律师", "在外面接待、不在办公室电脑前", "回看这位当事人上次问过什么", "在手机上能打开该当事人此前的回复"]
    : ["接待律师", "当事人交来材料之后", "把案件材料按名称排好，让主办律师接着看", "抽查时材料按约定方式排好"];
  for (let i = 0; i < 4; i++) await areas.nth(i).fill(good[i]);
  await page.getByRole("button", { name: /提交复习/ }).click();
  await page.waitForTimeout(400);
  log("B4_GOOD_REVIEW_DONE " + (await navText(page, /复习回合/)).includes("已完成"));
}

if (errors.length) { log("CONSOLE_ERRORS"); errors.forEach((e) => log("  " + e)); } else log("CONSOLE_CLEAN");
await browser.close();
