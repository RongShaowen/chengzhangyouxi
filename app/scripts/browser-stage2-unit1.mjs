// 阶段 2 单元 1 浏览器端到端验证（0 控制台报错、0 404）
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const APP = "/workspace/project/app";
const SHOT_DIR = path.join(APP, "e2e-stage2-unit1");
const OUT_LOG = path.join(APP, "browser-stage2-unit1-output.txt");
fs.mkdirSync(SHOT_DIR, { recursive: true });

const unit1New = JSON.parse(fs.readFileSync(path.join(APP, "src/content/unit1-new.json"), "utf8"));
const skipTests = JSON.parse(fs.readFileSync(path.join(APP, "src/content/skip-tests.json"), "utf8"));

const BASE = "http://127.0.0.1:5173/";
const browser = await chromium.launch({ headless: true, executablePath: "/opt/google/chrome/chrome" });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();

const errors = [];
const http400s = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push("console.error: " + m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400) http400s.push("HTTP " + r.status() + " " + r.url());
});
page.on("requestfailed", (r) => errors.push("requestfailed " + r.url() + " " + (r.failure()?.errorText || "")));

const lines = [];
let fails = 0;
const log = (s) => { console.log(s); lines.push(s); };
const check = (name, cond, detail = "") => {
  if (!cond) fails++;
  log((cond ? "PASS " : "FAIL ") + name + (detail ? " :: " + detail : ""));
};
const shot = (name) => page.screenshot({ path: path.join(SHOT_DIR, name + ".png"), fullPage: true });
const wait = (ms) => page.waitForTimeout(ms);
const body = () => page.locator("body").innerText();
const navBtn = (id) => page.locator("aside.nav ul.list button", { hasText: id }).first();

async function resetApp() {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => new Promise((res) => {
    const r = indexedDB.deleteDatabase("keyval-store");
    r.onsuccess = () => res();
    r.onerror = () => res();
    r.onblocked = () => res();
  }));
  await page.reload({ waitUntil: "networkidle" });
  await wait(200);
}

// ==========================================
// 1. 顺序解锁 & 1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06
// ==========================================
await resetApp();
check("初始 1-01 可进入", !(await navBtn("1-01").isDisabled()));
check("初始 1-02 未解锁", await navBtn("1-02").isDisabled());
check("初始 1-03 未解锁", await navBtn("1-03").isDisabled());
check("初始 1-04 未解锁", await navBtn("1-04").isDisabled());
check("初始 1-05 未解锁", await navBtn("1-05").isDisabled());
check("初始 1-06 未解锁", await navBtn("1-06").isDisabled());

// 完成 1-01
await page.getByRole("button", { name: /先问律所/ }).click();
await wait(150);
await page.getByRole("button", { name: /完成本段诊断/ }).click();
await wait(150);
const handlingBtn = page.getByRole("button", { name: /先写成谁/ }).first();
if (await handlingBtn.count()) await handlingBtn.click();
await wait(150);

// 填写 1-01 改写 4 格并提交
const inputs101 = page.locator("main input[type='text'], main textarea");
await inputs101.nth(0).fill("大律所的接待律师和主办律师");
await inputs101.nth(1).fill("每周五下午主办律师核对本周当事人咨询记录时");
await inputs101.nth(2).fill("把本周咨询记录整理出含问题、回复、时间和委托编号的清单交给主办律师核对");
await inputs101.nth(3).fill("抽查本周 10 次咨询记录导出都能核对无遗漏，主办律师无需再手动补截图");
await page.getByRole("button", { name: /提交改写|提交/ }).first().click();
await wait(250);

check("掌握 1-01 后 1-02 解锁", !(await navBtn("1-02").isDisabled()));
check("掌握 1-01 后 1-03 仍锁定（恢复按序号解锁）", await navBtn("1-03").isDisabled());

// 进入 1-02：先提交全错（0/5）触发变体重试，再在变体上全对掌握
await navBtn("1-02").click();
await wait(200);
const steps102 = unit1New.levels["1-02"].steps;
for (const s of steps102) {
  const wrongKey = s.options.find((o) => !o.isCorrect).key;
  await page.locator(`input[data-step-opt="${s.stepNum}-${wrongKey}"]`).check();
}
await page.getByRole("button", { name: /提交 1-02/ }).click();
await wait(200);
check("1-02 错解被拒且出现开始变体重试", (await body()).includes("开始变体重试"));

// 点击开始变体重试并在抽到的变体上全对提交
await page.getByRole("button", { name: "开始变体重试" }).click();
await wait(200);
const h1AfterRetry = await page.locator("h1").innerText();
const variant102 = unit1New.levels["1-02"].retryVariants.find((v) => h1AfterRetry.includes(v.title));
check("1-02 变体重试抽中同目标变体", !!variant102, h1AfterRetry);
for (const s of variant102.steps) {
  const okKey = s.options.find((o) => o.isCorrect).key;
  await page.locator(`input[data-step-opt="${s.stepNum}-${okKey}"]`).check();
}
await page.getByRole("button", { name: /提交 1-02/ }).click();
await wait(250);
check("1-02 变体重试通过后记为已掌握", (await navBtn("1-02").innerText()).includes("已掌握"));
check("1-02 结算后现金仍为 18 万元（不扣现金）", (await page.locator("header.topbar").innerText()).includes("18"));
check("掌握 1-02 后 1-03 解锁", !(await navBtn("1-03").isDisabled()));
check("掌握 1-02 后 1-04 仍锁定", await navBtn("1-04").isDisabled());
await shot("01-102-mastered");

// 进入 1-03 并掌握
await navBtn("1-03").click();
await wait(250);
const goodLim103 = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
await page.locator("textarea.code").fill("SELECT event_id, firm_id FROM events WHERE event_name = 'export_consult' AND day >= '2026-03-02' AND day <= '2026-03-08';");
const ta103 = page.locator("main textarea");
await ta103.nth(1).fill(goodLim103);
const ev103 = page.locator("main input[type='text']");
if (await ev103.count() >= 2) {
  await ev103.nth(0).fill("不能。这只说明这一周有点击导出咨询记录的事件");
  await ev103.nth(1).fill("三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么");
} else if (await ta103.count() >= 4) {
  await ta103.nth(2).fill("不能。这只说明这一周有点击导出咨询记录的事件");
  await ta103.nth(3).fill("三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么");
}
await page.getByRole("button", { name: "提交查询与说明" }).click();
await wait(500);
check("1-03 掌握后 1-04 解锁", !(await navBtn("1-04").isDisabled()));
check("1-03 掌握后 1-05 仍锁定", await navBtn("1-05").isDisabled());

// 进入 1-04：先提交典型错解 4（只筛 wrong_answer）被拒，再提交参考解掌握
await navBtn("1-04").click();
await wait(200);
await page.locator('textarea[data-sql-level="1-04"]').fill(unit1New.levels["1-04"].typicalErrors[3].sql);
await page.getByRole("button", { name: "提交并判题" }).click();
await wait(350);
check("1-04 只筛单标签错解被拒", !(await navBtn("1-04").innerText()).includes("已掌握"));

await page.locator('textarea[data-sql-level="1-04"]').fill(unit1New.levels["1-04"].referenceSql);
await page.getByRole("button", { name: "提交并判题" }).click();
await wait(350);
check("1-04 参考解通过并解锁 1-05", (await navBtn("1-04").innerText()).includes("已掌握") && !(await navBtn("1-05").isDisabled()));
check("1-04 掌握后 1-06 仍锁定", await navBtn("1-06").isDisabled());
await shot("02-104-mastered");

// 进入 1-05：先提交不写 ORDER BY 的典型错解 4，验证被拒；再提交参考解验证通过并解锁 1-06
await navBtn("1-05").click();
await wait(200);
await page.locator('textarea[data-sql-level="1-05"]').fill(unit1New.levels["1-05"].typicalErrors[3].sql);
await page.getByRole("button", { name: "提交并判题" }).click();
await wait(350);
const b105Fail = await body();
check("1-05 不写 ORDER BY 被拒并给出三段反馈", !(await navBtn("1-05").innerText()).includes("已掌握") && b105Fail.includes("ORDER BY"));

await page.locator('textarea[data-sql-level="1-05"]').fill(unit1New.levels["1-05"].referenceSql);
await page.getByRole("button", { name: "提交并判题" }).click();
await wait(350);
check("1-05 参考解（含 ORDER BY）通过并解锁 1-06", (await navBtn("1-05").innerText()).includes("已掌握") && !(await navBtn("1-06").isDisabled()));
await shot("03-105-mastered");

// ==========================================
// 2. U1-SKIP 跳级测验：无提示、中途保存续做、同轮重考保留已达标题型并切套 B、全过完成
// ==========================================
await resetApp();
await navBtn("U1-SKIP").click();
await wait(250);
const skipBody0 = await body();
check("U1-SKIP 顶部显示无提示无 AI 帮助", skipBody0.includes("无提示、无 AI 帮助"));
check("U1-SKIP 页面无三级提示按钮", (await page.locator("button", { hasText: /提示 [123]/ }).count()) === 0);
check("U1-SKIP-3 写作区显式标注「这是自评，尚未独立核对」", skipBody0.includes("这是自评，尚未独立核对"));

// 中途输入 SQL 草稿并点击「保存进度并退出」，刷新后续做草稿保留
await page.locator('textarea[data-skip-sql="U1-SKIP-2"]').fill("SELECT firm_id FROM consult_events -- 草稿测试");
await wait(150);
await page.locator("#skip-save-exit-btn").click();
await wait(200);
await page.reload({ waitUntil: "networkidle" });
await wait(200);
await navBtn("U1-SKIP").click();
await wait(250);
const restoredSql = await page.locator('textarea[data-skip-sql="U1-SKIP-2"]').inputValue();
check("U1-SKIP 中途离开刷新后续做恢复 SQL 草稿", restoredSql.includes("草稿测试"), restoredSql);

// 提交 U1-SKIP-1（全对 → 达标）
const qD1 = skipTests.quizzes["U1-SKIP"].questions[0];
for (const s of qD1.steps) {
  const okKey = s.options.find((o) => o.isCorrect).key;
  await page.locator(`input[data-skip-opt="U1-SKIP-1-${s.stepNum}-${okKey}"]`).check();
}
await page.locator('button[data-skip-submit="U1-SKIP-1"]').click();
await wait(200);

// 提交 U1-SKIP-2（不写 ORDER BY → 未达标）
const qS2 = skipTests.quizzes["U1-SKIP"].questions[1];
await page.locator('textarea[data-skip-sql="U1-SKIP-2"]').fill(qS2.typicalErrors[3].sql);
await page.locator('textarea[data-skip-limitation="U1-SKIP-2"]').fill("不能证明所有律所都需要风险词自动标红按钮，这只是一周内部分律所的触发次数。");
await page.locator('button[data-skip-submit="U1-SKIP-2"]').click();
await wait(350);

// 提交 U1-SKIP-3（合格正文 + 4 维完整原文引用 + ≥4/5 → 达标）
const skipEssay =
  "使用清澜助手的律所接待律师与复核的主办律师在更新劳动争议接待口径后，需要看清回复依据的口径版本号。" +
  "完成标准：抽查更新口径后的 15 条劳动争议咨询回复都能直接看到最新生效版本号。" +
  "未验证假设：混用旧口径主要是旧文件没删干净，验证办法是抽查近一周 10 条会话检索日志核对源文件版本号。";
await page.locator('textarea[data-skip-essay="U1-SKIP-3"]').fill(skipEssay);
await page.locator('input[data-skip-evidence="U1-SKIP-3-audience"]').fill("使用清澜助手的律所接待律师与复核的主办律师在更新劳动争议接待口径后");
await page.locator('input[data-skip-evidence="U1-SKIP-3-done"]').fill("抽查更新口径后的 15 条劳动争议咨询回复都能直接看到最新生效版本号");
await page.locator('input[data-skip-evidence="U1-SKIP-3-hypothesis"]').fill("验证办法是抽查近一周 10 条会话检索日志核对源文件版本号");
await page.locator('input[data-skip-evidence="U1-SKIP-3-no_fact"]').fill("未验证假设：混用旧口径主要是旧文件没删干净");
await page.locator('button[data-skip-submit="U1-SKIP-3"]').click();
await wait(250);

const failSummary = await page.locator("#skip-failed-summary").innerText();
check("U1-SKIP 部分达标时整体未通过并显示重考按钮", failSummary.includes("本次跳级测验未通过") && failSummary.includes("针对未过的题型再试"));
await shot("04-skip-partial-fail");

// 点击「针对未过的题型再试」→ 验证保留决策与写作沿用记录，SQL 切至 U1-SKIP-B2
await page.locator("#skip-retake-btn").click();
await wait(250);
const retakeBody = await body();
check("重考保留已达标的决策与写作（显示沿用此前达标记录）", retakeBody.includes("沿用此前达标记录"));
check("重考将未达标的 SQL 切至套 B（U1-SKIP-B2）", (await page.locator('div[data-skip-card="U1-SKIP-B2"]').count()) === 1);
await shot("05-skip-retake-b");

// 在 U1-SKIP-B2 提交参考解 + 合格局限说明 → 三种题型全部达标 → 通过跳级测验
const qBS2 = skipTests.quizzes["U1-SKIP"].retakeQuestions[1];
await page.locator('textarea[data-skip-sql="U1-SKIP-B2"]').fill(qBS2.referenceSql);
await page.locator('textarea[data-skip-limitation="U1-SKIP-B2"]').fill("不能证明所有律所都需要自动发接待引导的按钮，这只统计了一周内部分律所的发送次数，无法代表全体律所的真实场景。");
await page.locator('button[data-skip-submit="U1-SKIP-B2"]').click();
await wait(350);

const passSummary = await page.locator("#skip-passed-summary").innerText();
const topText = await page.locator("header.topbar").innerText();
check("套 B2 通过后 U1-SKIP 整体通过", passSummary.includes("单元 1 跳级测验已通过") && passSummary.includes("1、3、7、21 天后复习"));
check("U1-SKIP 通过后指标汇总结算为信任 68、士气 67、现金 18", topText.includes("68") && topText.includes("67") && topText.includes("18"), topText);
await shot("06-skip-passed");

// ==========================================
// 3. 阶段 1 旧存档导入自动迁移
// ==========================================
await resetApp();
const legacyExport = {
  version: 1,
  company: "清澜科技",
  product: "清澜助手",
  metrics: { users: 1200, revenue: 8, trust: 64, morale: 65, techDebt: 30, cash: 18 },
  firstDecisionDone: true,
  firstDecisionChoice: "ask_firm",
  diagnosticDone: true,
  diagnosticDraft: {},
  reviewDone: true,
  reviewDraft: {},
  reviewVariantId: "B",
  levels: {
    "1-01": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
    "1-03": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
    "1-06": { status: "open", mastered: false, usedHint3OnMasteryAttempt: true, draft: { essay: "阶段1草稿" }, hints: { submissions: 1, unlockedLevel: 3, highestViewed: 3, usedHint3: true } },
    "1-12": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
    review: { status: "open", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: { submissions: 1, unlockedLevel: 1, highestViewed: 0, usedHint3: false } },
  },
  currentScreen: "1-06",
  updatedAt: "2026-12-18T10:00:00.000Z",
};
const tmpLegacyPath = path.join(SHOT_DIR, "legacy-stage1-test.json");
fs.writeFileSync(tmpLegacyPath, JSON.stringify(legacyExport, null, 2));
await page.locator("#import-file").setInputFiles(tmpLegacyPath);
await wait(300);

const migText = await body();
check("导入旧阶段 1 存档后显示一次性迁移说明", (await page.locator("#migration-notice").count()) === 1);
check("导入旧存档后章节进度为 3 / 36 关（排除 levels[review]）", (await page.locator("#chapter-progress").innerText()).includes("3 / 36"));
check("导入旧存档后 1-02 可进入、1-04 锁定", !(await navBtn("1-02").isDisabled()) && (await navBtn("1-04").isDisabled()));
await page.locator("#chapter-overview summary").click();
await wait(150);
const overviewText = await page.locator("#chapter-overview").innerText();
check("单元 2 保留 1-12 切片掌握记录但仍标为尚未交付", overviewText.includes("尚未交付 · 下一单元") && overviewText.includes("阶段 1 切片保留"));
await shot("07-legacy-migration");

// 汇总控制台与 HTTP 校验
check("全程 0 控制台报错 / 0 页面异常", errors.length === 0, errors.join(" | "));
check("全程 0 个 HTTP 404 / >=400", http400s.length === 0, http400s.join(" | "));

await browser.close();
log(`\nSUMMARY: fails=${fails}, errors=${errors.length}, http400s=${http400s.length}`);
fs.writeFileSync(OUT_LOG, lines.join("\n") + "\n");
process.exit(fails > 0 ? 1 : 0);
