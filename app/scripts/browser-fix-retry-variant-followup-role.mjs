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
  await page.screenshot({ path: "/project/app/screenshot-fix-followup-role-entry.png", fullPage: true });
  return title.trim();
}

async function submitEssay(essay, tag, shot, textareaShot) {
  if (textareaShot) {
    await page.locator("textarea.essay").fill(essay);
    await page.locator("textarea.essay").screenshot({ path: textareaShot });
    log(tag + "_TEXTAREA " + (await page.locator("textarea.essay").inputValue()));
  }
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
  const bl = body.split("\n");
  const fi = bl.findIndex((x) => x.trim() === "错在哪");
  const fbLine = fi >= 0 ? (bl[fi + 1] || "") : (bl.find((x) => x.includes("错在哪")) || "");
  if (fbLine) log(tag + "_FB " + fbLine.slice(0, 160));
  const mastered = status.includes("已掌握");
  log(tag + "_MASTERED " + mastered);
  return { status, mastered };
}


async function freshOn(want, label) {
  for (let k = 0; k < 12; k++) {
    await startFresh();
    await master103ViaRetry();
    const t = await fail106AndStartRetry();
    if (t.includes(want)) { log(label + " title=" + t); return true; }
    log(label + "_SKIP " + t);
  }
  return false;
}

const b1 =
  "当事人重复追问。接待律师。抽查重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文";
const b2 =
  "接待律师 重复追问。当事人重复追问。抽查重复追问。回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文";
const b3 =
  "当事人。接待律师。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
const b4 =
  "接待律师要重复追问当事人。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
const a5 =
  "当事人询问委托进度。接待律师。抽查一组进度询问，回复给出该委托当前的进度。假设检索没有取到进度记录。验证办法是看检索结果。";
const progressGood =
  "接待律师在当事人询问委托进度时，要用助手查出这份委托现在的进度再告诉当事人。抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
const followupGood =
  "接待律师面对同一位当事人重复追问同一件事时，要得到接上前次内容的说明。抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
const followupNo同一位 =
  "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";

const tailA =
  "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
const aLeaks = [
  "当事人询问委托进度。接待律师。要用助手。",
  "当事人询问委托进度。接待律师。要用得到。",
  "当事人询问委托进度。接待律师。想告诉。",
  "当事人询问委托进度。接待律师。要用查。",
  "接待律师。要用助手查出进度。",
  "当事人询问委托进度。接待律师。要用助手查出这份委托现在的进度。",
].map((h) => h + tailA);
const aTwo = "当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA;
const aLawyerOnly = "接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA;
const aWhen = "接待律师在当事人询问委托进度时。" + tailA;
const tailB =
  "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
const aPunct = [
  "当事人询问委托进度；接待律师；要用助手查出进度。",
  "当事人询问委托进度、接待律师、要用助手查出进度。",
  "当事人询问委托进度：接待律师：要用助手查出进度。",
].map((h) => h + tailA);
const bPunct = [
  "当事人重复追问；接待律师；要得到说明。",
  "当事人重复追问、接待律师、要得到说明。",
  "当事人重复追问：接待律师：要得到说明。",
].map((h) => h + tailB);
const bPeriod = "当事人重复追问。接待律师要得到接上前次内容的说明。" + tailB;
const bSemi = "当事人重复追问；接待律师要得到接上前次内容的说明。" + tailB;
const aPeriodLeaks = aLeaks;
const aSep = [
  "当事人询问委托进度，接待律师，要用助手查出进度。",
  "当事人询问委托进度 接待律师 要用助手查出进度。",
  "当事人询问委托进度/接待律师/要用助手查出进度。",
].map((h) => h + tailA);
const bSep = ["当事人重复追问，接待律师，要得到说明。"].map((h) => h + tailB);
const aSym = ["—", "｜", "（"].map((sep) => ["当事人询问委托进度", "接待律师", "要用助手查出进度"].join(sep) + "。" + tailA);
const bSym = ["—", "｜", "（"].map((sep) => ["当事人重复追问", "接待律师", "要得到说明"].join(sep) + "。" + tailB);
const aCommaGood = "当事人询问委托进度时，接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA;
const aConj = ["和", "以及", "的"].map((sep) => ["当事人询问委托进度", "接待律师", "要用助手查出进度"].join(sep) + "。" + tailA);
const bConj = ["和", "以及", "的"].map((sep) => ["当事人重复追问", "接待律师", "要得到说明"].join(sep) + "。" + tailB);
const aCoordGood = "接待律师和助理要用助手查出这份委托现在的进度。" + tailA;
const bCoordGood = "当事人重复追问和接待律师要得到接上前次内容的说明。" + tailB;

const seen = { A: false, B: false };
const results = {};

for (let attempt = 0; attempt < 8 && (!seen.A || !seen.B); attempt++) {
  await startFresh();
  await master103ViaRetry();
  const title = await fail106AndStartRetry();
  const isA = title.includes("委托进度");
  const isB = title.includes("重复追问");
  if (isA && !seen.A) {
    log("TEST_VARIANT_A attempt=" + attempt + " title=" + title);
    results.A5 = await submitEssay(a5, "A5", "/project/app/screenshot-fix-followup-role-a5.png");
    for (let i = 0; i < aLeaks.length; i++) {
      results["A_LEAK" + (i + 1)] = await submitEssay(aLeaks[i], "A_LEAK" + (i + 1), "/project/app/screenshot-fix-followup-role-a-leak" + (i + 1) + ".png");
    }
    for (let i = 0; i < aPunct.length; i++) {
      results["A_PUNCT" + (i + 1)] = await submitEssay(aPunct[i], "A_PUNCT" + (i + 1), "/project/app/screenshot-fix-followup-role-a-punct" + (i + 1) + ".png");
    }
    for (let i = 0; i < aSep.length; i++) {
      results["A_SEP" + (i + 1)] = await submitEssay(aSep[i], "A_SEP" + (i + 1), "/project/app/screenshot-fix-followup-role-a-sep" + (i + 1) + ".png");
    }
    for (let i = 0; i < aSym.length; i++) {
      results["A_SYM" + (i + 1)] = await submitEssay(aSym[i], "A_SYM" + (i + 1), "/project/app/screenshot-fix-followup-role-a-sym" + (i + 1) + ".png");
    }
    for (let i = 0; i < aConj.length; i++) {
      results["A_CONJ" + (i + 1)] = await submitEssay(aConj[i], "A_CONJ" + (i + 1), "/project/app/screenshot-fix-followup-role-a-conj" + (i + 1) + ".png");
    }
    results.A_TWO = await submitEssay(aTwo, "A_TWO", "/project/app/screenshot-fix-followup-role-a-two.png");
    // 另起一轮单独提交「接待律师要用助手查出这份委托现在的进度再告诉当事人。」
    for (let k = 0; k < 10 && !results.A_LAWYER_ONLY; k++) {
      await startFresh();
      await master103ViaRetry();
      const t4 = await fail106AndStartRetry();
      if (!t4.includes("委托进度")) { log("A_LAWYER_ONLY_SKIP " + t4); continue; }
      log("TEST_VARIANT_A_LAWYER_ONLY title=" + t4);
      results.A_LAWYER_ONLY = await submitEssay(aLawyerOnly, "A_LAWYER_ONLY", "/project/app/screenshot-fix-followup-role-a-lawyer-only.png");
    }
    // 另起一轮单独提交 progressGood
    if (await freshOn("委托进度", "TEST_VARIANT_A_GOOD")) {
      results.A_GOOD = await submitEssay(progressGood, "A_GOOD", "/project/app/screenshot-fix-followup-role-a-good.png", "/project/app/screenshot-fix-followup-role-a-good-essay.png");
    }
    // 另起一轮核对「接待律师在当事人询问委托进度时。」
    for (let k = 0; k < 10 && !results.A_WHEN; k++) {
      await startFresh();
      await master103ViaRetry();
      const t3 = await fail106AndStartRetry();
      if (!t3.includes("委托进度")) { log("A_WHEN_SKIP " + t3); continue; }
      log("TEST_VARIANT_A_WHEN title=" + t3);
      results.A_WHEN = await submitEssay(aWhen, "A_WHEN", "/project/app/screenshot-fix-followup-role-a-when.png");
    }
    if (await freshOn("委托进度", "TEST_VARIANT_A_COMMA_GOOD")) {
      results.A_COMMA_GOOD = await submitEssay(aCommaGood, "A_COMMA_GOOD", "/project/app/screenshot-fix-followup-role-a-comma-good.png");
    }
    if (await freshOn("委托进度", "TEST_VARIANT_A_COORD_GOOD")) {
      results.A_COORD_GOOD = await submitEssay(aCoordGood, "A_COORD_GOOD", "/project/app/screenshot-fix-followup-role-a-coord-good.png");
    }
    seen.A = true;
  } else if (isB && !seen.B) {
    log("TEST_VARIANT_B attempt=" + attempt + " title=" + title);
    results.B1 = await submitEssay(b1, "B1", "/project/app/screenshot-fix-followup-role-b1.png");
    results.B2 = await submitEssay(b2, "B2", "/project/app/screenshot-fix-followup-role-b2.png");
    results.B3 = await submitEssay(b3, "B3", "/project/app/screenshot-fix-followup-role-b3.png");
    results.B4 = await submitEssay(b4, "B4", "/project/app/screenshot-fix-followup-role-b4.png");
    for (let i = 0; i < bPunct.length; i++) {
      results["B_PUNCT" + (i + 1)] = await submitEssay(bPunct[i], "B_PUNCT" + (i + 1), "/project/app/screenshot-fix-followup-role-b-punct" + (i + 1) + ".png");
    }
    for (let i = 0; i < bSep.length; i++) {
      results["B_SEP" + (i + 1)] = await submitEssay(bSep[i], "B_SEP" + (i + 1), "/project/app/screenshot-fix-followup-role-b-sep" + (i + 1) + ".png");
    }
    for (let i = 0; i < bSym.length; i++) {
      results["B_SYM" + (i + 1)] = await submitEssay(bSym[i], "B_SYM" + (i + 1), "/project/app/screenshot-fix-followup-role-b-sym" + (i + 1) + ".png");
    }
    for (let i = 0; i < bConj.length; i++) {
      results["B_CONJ" + (i + 1)] = await submitEssay(bConj[i], "B_CONJ" + (i + 1), "/project/app/screenshot-fix-followup-role-b-conj" + (i + 1) + ".png");
    }
    const roleNamed = [
      "当事人重复追问。接待律师在当事人。",
      "当事人重复追问，接待律师在当事人。",
      "当事人重复追问。接待律师面对当事人。",
      "当事人重复追问。接待律师要回复。",
      "当事人重复追问。接待律师要说明。",
    ].map((h) => h + tailB);
    const roleNear = [
      "当事人重复追问；接待律师在当事人。",
      "当事人重复追问和接待律师要回复。",
      "接待律师要说明。当事人重复追问。",
      "当事人重复追问。接待律师要得到说明。",
      "接待律师在当事人重复追问时，要回复。",
      "接待律师在当事人重复追问时。",
    ].map((h) => h + tailB);
    for (let i = 0; i < roleNamed.length; i++) {
      results["ROLE" + (i + 1)] = await submitEssay(roleNamed[i], "ROLE" + (i + 1), "/project/app/screenshot-fix-followup-role-named" + (i + 1) + ".png");
    }
    for (let i = 0; i < roleNear.length; i++) {
      results["NEAR" + (i + 1)] = await submitEssay(roleNear[i], "NEAR" + (i + 1), "/project/app/screenshot-fix-followup-role-near" + (i + 1) + ".png");
    }
    results.B_NO_同一位 = await submitEssay(followupNo同一位, "B_NO_同一位", "/project/app/screenshot-fix-followup-role-b-no-同位.png");
    const roleGoods = [
      ["ROLE_GOOD_FACE", "接待律师在当事人重复追问同一件事时，要给出接上前次内容的说明。" + tailB],
      ["ROLE_GOOD_COMMA", "当事人重复追问，接待律师要得到接上前次内容的说明。" + tailB],
      ["ROLE_GOOD_REPLY", "同一位当事人重复追问同一件事时，接待律师要得到接上前面说明的回复。" + tailB],
    ];
    for (const [tag, essay] of roleGoods) {
      if (await freshOn("重复追问", "TEST_" + tag)) {
        results[tag] = await submitEssay(essay, tag, "/project/app/screenshot-fix-followup-role-" + tag.toLowerCase() + ".png");
      }
    }
    // 另起一轮，单独提交 followupGood，截图里要能看出 followupGood 原文
    for (let k = 0; k < 10 && !results.B_GOOD; k++) {
      await startFresh();
      await master103ViaRetry();
      const t2 = await fail106AndStartRetry();
      if (!t2.includes("重复追问")) { log("B_GOOD_SKIP " + t2); continue; }
      log("TEST_VARIANT_B_FOLLOWUPGOOD title=" + t2);
      results.B_GOOD = await submitEssay(followupGood, "B_GOOD", "/project/app/screenshot-fix-followup-role-b-good.png", "/project/app/screenshot-fix-followup-role-b-good-essay.png");
      const shown = await page.locator("body").innerText();
      log("B_GOOD_PAGE_HAS_FOLLOWUPGOOD " + shown.includes("接待律师面对同一位当事人重复追问同一件事时"));
    }
    if (await freshOn("重复追问", "TEST_VARIANT_B_PERIOD_GOOD")) {
      results.B_PERIOD = await submitEssay(bPeriod, "B_PERIOD", "/project/app/screenshot-fix-followup-role-b-period.png");
    }
    if (await freshOn("重复追问", "TEST_VARIANT_B_SEMI_GOOD")) {
      results.B_SEMI = await submitEssay(bSemi, "B_SEMI", "/project/app/screenshot-fix-followup-role-b-semi.png");
    }
    if (await freshOn("重复追问", "TEST_VARIANT_B_COORD_GOOD")) {
      results.B_COORD_GOOD = await submitEssay(bCoordGood, "B_COORD_GOOD", "/project/app/screenshot-fix-followup-role-b-coord-good.png");
    }
    seen.B = true;
  } else {
    log("SKIP_ALREADY_SEEN " + title);
  }
}

log("SEEN_A " + seen.A);
log("SEEN_B " + seen.B);
log("EXPECT A5_false B1_false B2_false B3_false B4_false A_GOOD_true B_GOOD_true A_LEAK1-6_false A_TWO_true A_WHEN_true B_NO_同一位_true");
log(
  "GOT A5_" + !results.A5?.mastered +
  " B1_" + !results.B1?.mastered +
  " B2_" + !results.B2?.mastered +
  " B3_" + !results.B3?.mastered +
  " B4_" + !results.B4?.mastered +
  " A_GOOD_" + !!results.A_GOOD?.mastered +
  " B_GOOD_" + !!results.B_GOOD?.mastered +
  " B_NO_同一位_" + !!results.B_NO_同一位?.mastered +
  " A_LEAKS_" + [1,2,3,4,5,6].map((i) => results["A_LEAK" + i] ? !results["A_LEAK" + i].mastered : "MISSING").join(",") +
  " A_TWO_" + !!results.A_TWO?.mastered +
  " A_WHEN_" + !!results.A_WHEN?.mastered +
  " A_LAWYER_ONLY_" + !!results.A_LAWYER_ONLY?.mastered +
  " A_PUNCT_REJECTED_" + [1,2,3].map((i) => results["A_PUNCT" + i] ? !results["A_PUNCT" + i].mastered : "MISSING").join(",") +
  " B_PUNCT_REJECTED_" + [1,2,3].map((i) => results["B_PUNCT" + i] ? !results["B_PUNCT" + i].mastered : "MISSING").join(",") +
  " B_PERIOD_" + !!results.B_PERIOD?.mastered +
  " B_SEMI_" + !!results.B_SEMI?.mastered +
  " A_SEP_REJECTED_" + [1,2,3].map((i) => results["A_SEP" + i] ? !results["A_SEP" + i].mastered : "MISSING").join(",") +
  " B_SEP_REJECTED_" + (results.B_SEP1 ? !results.B_SEP1.mastered : "MISSING") +
  " A_COMMA_GOOD_" + !!results.A_COMMA_GOOD?.mastered +
  " A_SYM_REJECTED_" + [1,2,3].map((i) => results["A_SYM" + i] ? !results["A_SYM" + i].mastered : "MISSING").join(",") +
  " B_SYM_REJECTED_" + [1,2,3].map((i) => results["B_SYM" + i] ? !results["B_SYM" + i].mastered : "MISSING").join(",") +
  " A_CONJ_REJECTED_" + [1,2,3].map((i) => results["A_CONJ" + i] ? !results["A_CONJ" + i].mastered : "MISSING").join(",") +
  " B_CONJ_REJECTED_" + [1,2,3].map((i) => results["B_CONJ" + i] ? !results["B_CONJ" + i].mastered : "MISSING").join(",") +
  " A_COORD_GOOD_" + !!results.A_COORD_GOOD?.mastered +
  " B_COORD_GOOD_" + !!results.B_COORD_GOOD?.mastered +
  " ROLE_REJECTED_" + [1,2,3,4,5].map((i) => results["ROLE" + i] ? !results["ROLE" + i].mastered : "MISSING").join(",") +
  " NEAR_REJECTED_" + [1,2,3,4,5,6].map((i) => results["NEAR" + i] ? !results["NEAR" + i].mastered : "MISSING").join(",") +
  " ROLE_GOOD_FACE_" + !!results.ROLE_GOOD_FACE?.mastered +
  " ROLE_GOOD_COMMA_" + !!results.ROLE_GOOD_COMMA?.mastered +
  " ROLE_GOOD_REPLY_" + !!results.ROLE_GOOD_REPLY?.mastered
);
log("CONSOLE_ERRORS " + (errors.length ? errors.join(" | ") : "NONE"));

const ok =
  seen.A && seen.B &&
  results.A5 && !results.A5.mastered &&
  results.B1 && !results.B1.mastered &&
  results.B2 && !results.B2.mastered &&
  results.B3 && !results.B3.mastered &&
  results.B4 && !results.B4.mastered &&
  results.A_GOOD?.mastered &&
  results.B_GOOD?.mastered &&
  results.B_NO_同一位?.mastered &&
  [1,2,3,4,5,6].every((i) => results["A_LEAK" + i] && !results["A_LEAK" + i].mastered) &&
  results.A_TWO?.mastered &&
  results.A_WHEN?.mastered &&
  results.A_LAWYER_ONLY?.mastered &&
  [1,2,3].every((i) => results["A_PUNCT" + i] && !results["A_PUNCT" + i].mastered) &&
  [1,2,3].every((i) => results["B_PUNCT" + i] && !results["B_PUNCT" + i].mastered) &&
  results.B_PERIOD?.mastered &&
  results.B_SEMI?.mastered &&
  [1,2,3].every((i) => results["A_SEP" + i] && !results["A_SEP" + i].mastered) &&
  results.B_SEP1 && !results.B_SEP1.mastered &&
  results.A_COMMA_GOOD?.mastered &&
  [1,2,3].every((i) => results["A_SYM" + i] && !results["A_SYM" + i].mastered) &&
  [1,2,3].every((i) => results["B_SYM" + i] && !results["B_SYM" + i].mastered) &&
  [1,2,3].every((i) => results["A_CONJ" + i] && !results["A_CONJ" + i].mastered) &&
  [1,2,3].every((i) => results["B_CONJ" + i] && !results["B_CONJ" + i].mastered) &&
  results.A_COORD_GOOD?.mastered &&
  results.B_COORD_GOOD?.mastered &&
  [1,2,3,4,5].every((i) => results["ROLE" + i] && !results["ROLE" + i].mastered) &&
  [1,2,3,4,5,6].every((i) => results["NEAR" + i] && !results["NEAR" + i].mastered) &&
  results.ROLE_GOOD_FACE?.mastered &&
  results.ROLE_GOOD_COMMA?.mastered &&
  results.ROLE_GOOD_REPLY?.mastered;

log("PASS " + !!ok);
fs.writeFileSync("/project/app/browser-fix-retry-variant-followup-role-output.txt", lines.join("\n") + "\n");
await browser.close();
if (!ok) process.exit(2);
