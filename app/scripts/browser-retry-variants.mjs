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
const badLim = "今天天气不错";

async function fail103Main() {
  await page.getByRole("button", { name: /1-03/ }).click();
  await page.waitForTimeout(300);
  const body = await page.locator("body").innerText();
  log("103_FIRST_ENTRY " + (body.includes("重试 · 变体") ? "VARIANT" : "MAIN"));
  log("103_MAIN_DATES " + body.includes("2026-03-02"));
  await page.locator("textarea.code").fill(refSql);
  const areas = page.locator("main textarea");
  await areas.nth(1).fill(badLim);
  await areas.nth(2).fill(badLim);
  await areas.nth(3).fill(badLim);
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(800);
  log("103_AFTER_FAIL " + await navText(/1-03/));
}

async function startRetry103() {
  const btn = page.getByRole("button", { name: /开始变体重试/ });
  log("103_RETRY_BTN " + (await btn.count()));
  await btn.click();
  await page.waitForTimeout(500);
  const body = await page.locator("body").innerText();
  const title = (body.match(/1-03 重试 · 变体：([^\n]+)/) || [])[1] || "UNKNOWN";
  log("103_VARIANT " + title.trim());
  log("103_SHOWS_MAIN_DATES " + body.includes("2026-03-02 至 2026-03-08"));
  await page.screenshot({ path: "/project/app/screenshot-retry-103-variant.png", fullPage: true });
  return title.trim();
}

async function pass103Variant(title) {
  const isA = title.includes("换日期范围");
  const sql = isA
    ? "SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-02-16' AND day <= '2026-02-22';"
    : "SELECT event_id, firm_id FROM events WHERE event_name = 'download_case_material' AND day >= '2026-03-09' AND day <= '2026-03-15';";
  const lim = isA
    ? "不能。这只说明上上周有点击导出咨询记录的事件。这四行来自 f2、f6、f8 三家律所，而且没有说明提出按钮的律所要拿导出结果做什么。"
    : "不能。这只说明这一周有点击下载案件材料的事件。这三行来自 f2、f4 两家律所，而且没有说明提出下载的律所要拿案件材料做什么。";
  await page.locator("textarea.code").fill(sql);
  const areas = page.locator("main textarea");
  await areas.nth(1).fill(lim);
  await areas.nth(2).fill(lim.slice(0, 30));
  await areas.nth(3).fill(isA ? "这四行来自 f2、f6、f8 三家律所" : "这三行来自 f2、f4 两家律所");
  // evidence must be exact substring
  const ev1 = isA ? "不能。这只说明上上周有点击导出咨询记录的事件" : "不能。这只说明这一周有点击下载案件材料的事件";
  const ev2 = isA ? "这四行来自 f2、f6、f8 三家律所" : "这三行来自 f2、f4 两家律所";
  await areas.nth(2).fill(ev1);
  await areas.nth(3).fill(ev2);
  await page.getByRole("button", { name: /提交查询与说明/ }).click();
  await page.waitForTimeout(900);
  log("103_VARIANT_RESULT " + await navText(/1-03/));
  await page.screenshot({ path: "/project/app/screenshot-retry-103-mastered.png", fullPage: true });
}

async function fail106Main() {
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
  log("106_AFTER_FAIL " + await navText(/1-06/));
}

async function startRetry106() {
  const btn = page.getByRole("button", { name: /开始变体重试/ });
  log("106_RETRY_BTN " + (await btn.count()));
  await btn.click();
  await page.waitForTimeout(500);
  const body = await page.locator("body").innerText();
  const title = (body.match(/1-06 重试 · 变体：([^\n]+)/) || [])[1] || "UNKNOWN";
  log("106_VARIANT " + title.trim());
  await page.screenshot({ path: "/project/app/screenshot-retry-106-variant.png", fullPage: true });
  return title.trim();
}

async function pass106Variant(title) {
  const isA = title.includes("委托进度");
  const essay = isA
    ? "接待律师在当事人询问委托进度时，要用助手查出这份委托现在的进度再告诉当事人。抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。"
    : "接待律师面对同一位当事人重复追问同一件事时，要得到接上前次内容的说明。抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
  const excerpts = isA
    ? ["接待律师在当事人询问委托进度时", "抽查一组进度询问，回复给出该委托当前的进度", "检索没有取到这份委托的进度记录", "查看这些失败会话的检索结果"]
    : ["同一位当事人重复追问同一件事", "抽查一组重复追问，回复指出此前已说明的内容", "回复没有带上这次对话前面的内容", "查看这些重复追问的会话"];
  await page.locator("textarea.essay").fill(essay);
  const areas = page.locator("main textarea");
  const n = await areas.count();
  for (let i = 1; i < n; i++) await areas.nth(i).fill(excerpts[i - 1] || essay);
  await page.getByRole("button", { name: /提交作文与自评/ }).click();
  await page.waitForTimeout(800);
  log("106_VARIANT_RESULT " + await navText(/1-06/));
  await page.screenshot({ path: "/project/app/screenshot-retry-106-mastered.png", fullPage: true });
}

async function fail112Main() {
  await page.getByRole("button", { name: /1-12/ }).click();
  await page.waitForTimeout(400);
  const body = await page.locator("body").innerText();
  log("112_FIRST_ENTRY " + (body.includes("重试 · 变体") ? "VARIANT" : "MAIN"));
  // overwrite with wrong code that drops empties
  const wrong = `def organize_feedback(items):
    result = []
    for item in items:
        if item["text"] == "":
            continue
        row = {"text": item["text"], "fact": "", "user_explain": "", "our_guess": "", "missing": False}
        if item["kind"] in ("fact", "user_explain", "our_guess"):
            row[item["kind"]] = item["text"]
        result.append(row)
    return result
result = organize_feedback(items)
`;
  await page.locator("textarea.code").fill(wrong);
  await page.getByRole("button", { name: /运行并判定|运行并提交/ }).click();
  await page.waitForTimeout(8000);
  log("112_AFTER_FAIL " + await navText(/1-12/));
}

async function startRetry112() {
  const btn = page.getByRole("button", { name: /开始变体重试/ });
  log("112_RETRY_BTN " + (await btn.count()));
  await btn.click();
  await page.waitForTimeout(500);
  const body = await page.locator("body").innerText();
  const title = (body.match(/1-12 重试 · 变体：([^\n]+)/) || [])[1] || "UNKNOWN";
  log("112_VARIANT " + title.trim());
  await page.screenshot({ path: "/project/app/screenshot-retry-112-variant.png", fullPage: true });
  return title.trim();
}

async function pass112Variant() {
  // starter already has items; paste reference solution by reading from page state is hard —
  // fill a correct full script based on whichever variant is active.
  const body = await page.locator("body").innerText();
  const isA = body.includes("应用商店");
  const items = isA
    ? [
        { text: "评论写着：问委托进度，回复的是收费。", kind: "fact" },
        { text: "评论者说：我感觉这个助手不懂律所怎么接待当事人。", kind: "user_explain" },
        { text: "这条差评可能是因为检索没有取到进度说明。", kind: "our_guess" },
        { text: "同一周有 2 条评论提到答非所问。", kind: "fact" },
        { text: "", kind: "user_explain" },
      ]
    : [
        { text: "", kind: "fact" },
        { text: "委托进度询问被回答成收费标准", kind: "fact" },
        { text: "接待律师觉得助手不懂本所流程", kind: "user_explain" },
        { text: "标题里的答非所问可能来自检索偏差", kind: "our_guess" },
        { text: "上周工单标题 4 次出现材料缺失", kind: "fact" },
        { text: "律师说标题看不懂回复在讲什么", kind: "user_explain" },
      ];
  const code = "items = " + JSON.stringify(items, null, 4) + `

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
  await page.locator("textarea.code").fill(code);
  await page.getByRole("button", { name: /运行并判定|运行并提交/ }).click();
  await page.waitForTimeout(12000);
  log("112_VARIANT_RESULT " + await navText(/1-12/));
  await page.screenshot({ path: "/project/app/screenshot-retry-112-mastered.png", fullPage: true });
}

// Also verify first entry to 106/112 after mastering previous via main path is still MAIN
await startFresh();
await fail103Main();
const v103 = await startRetry103();
await pass103Variant(v103);

await fail106Main();
const v106 = await startRetry106();
await pass106Variant(v106);

await fail112Main();
const v112 = await startRetry112();
await pass112Variant();

// Fresh check: first enter 103 is main
await startFresh();
await page.getByRole("button", { name: /1-03/ }).click();
await page.waitForTimeout(300);
const firstBody = await page.locator("body").innerText();
log("103_FRESH_IS_MAIN " + (!firstBody.includes("重试 · 变体") && firstBody.includes("2026-03-02")));
log("ASSET index-CuH0Ly4B");
log("CONSOLE_ERRORS " + JSON.stringify(errors.slice(0, 10)));
log("CONSOLE_CLEAN " + (errors.length === 0 ? "yes" : "no"));

fs.writeFileSync("/project/app/browser-retry-variants-output.txt", lines.join("\n") + "\n");
await browser.close();
