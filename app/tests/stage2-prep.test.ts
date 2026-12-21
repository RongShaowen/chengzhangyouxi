import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  CHAPTER1_UNITS,
  CHAPTER1_LEVEL_ORDER,
  CHAPTER1_BOSS,
  SKIP_TEST_IDS,
  STAGE1_DELIVERED_LEVELS,
  validateChapterStructure,
  deliveredLevels,
  isLevelDelivered,
  getLevelContent,
  getReviewedSkipQuiz,
  unitOfLevel,
  type SkipQuizRegistryEntry,
} from "../src/content/registry";
import { statusesFor, SLICE_ORDER } from "../src/engine/unlock";
import { chapterView, skipEntryState } from "../src/engine/chapterUnlock";
import {
  enterSkipTest,
  leaveSkipTest,
  saveSkipDraft,
  submitSkipQuestion,
  restoreSkipAnswer,
  evaluateSkipTest,
  skipStatusLabel,
  skipTestHints,
  passedSkipUnits,
  type SkipGrader,
  type SkipProgressHolder,
  type SkipQuizDef,
} from "../src/engine/skipTest";
import { defaultProgress, type ProgressState } from "../src/types";
import { exportProgress, importProgress } from "../src/engine/progressIO";
import {
  createMemoryBackend,
  loadProgress,
  saveProgress,
  setProgressBackend,
  resetProgressBackend,
} from "../src/engine/store";

const root = resolve(__dirname, "..");
const metrics = { users: 1200, revenue: 8, trust: 60, morale: 65, techDebt: 30, cash: 18 };

describe("第 1 章单元注册与加载底座", () => {
  it("6 个单元、每单元 6 关、共 36 关，编号连续，Boss 预留", () => {
    expect(validateChapterStructure()).toEqual([]);
    expect(CHAPTER1_UNITS).toHaveLength(6);
    expect(CHAPTER1_LEVEL_ORDER).toHaveLength(36);
    expect(CHAPTER1_LEVEL_ORDER[0]).toBe("1-01");
    expect(CHAPTER1_LEVEL_ORDER[35]).toBe("1-36");
    expect(CHAPTER1_BOSS.id).toBe("BOSS1");
    expect(CHAPTER1_BOSS.reserved).toBe(true);
  });

  it("每单元跳级测验编号为 U1-SKIP…U6-SKIP，并登记该单元要求的题型", () => {
    expect(SKIP_TEST_IDS).toEqual(["U1-SKIP", "U2-SKIP", "U3-SKIP", "U4-SKIP", "U5-SKIP", "U6-SKIP"]);
    expect(CHAPTER1_UNITS[0].skipRequiredTypes).toEqual(["decision", "sql", "writing"]);
    expect(CHAPTER1_UNITS[5].skipRequiredTypes).toEqual(["decision", "sql", "python"]);
    expect(unitOfLevel("1-12")?.unit).toBe(2);
    expect(unitOfLevel("1-06")?.unit).toBe(1);
  });

  it("单元 1 全部 6 关及遗留 1-12 已从注册表加载，单元 2 未交付关卡标为未交付", () => {
    expect(deliveredLevels()).toEqual(["1-01", "1-02", "1-03", "1-04", "1-05", "1-06", "1-12"]);
    for (const id of [...STAGE1_DELIVERED_LEVELS, "1-02", "1-04", "1-05"]) {
      expect(isLevelDelivered(id)).toBe(true);
      expect(getLevelContent<any>(id)?.id ?? id).toBeTruthy();
    }
    for (const id of ["1-07", "1-08", "1-13"]) expect(isLevelDelivered(id)).toBe(false);
    expect([...SLICE_ORDER]).toEqual(["1-01", "1-02", "1-03", "1-04", "1-05", "1-06"]);
  });

  it("跳级测验题库已评审交付（U1-SKIP）可用；未登记或未评审（U2-SKIP…U6-SKIP）不返回题库", () => {
    expect(getReviewedSkipQuiz("U1-SKIP")?.questions).toHaveLength(3);
    for (const id of SKIP_TEST_IDS.slice(1)) expect(getReviewedSkipQuiz(id)).toBeUndefined();
    const fake: SkipQuizDef = { id: "U1-SKIP", unit: 1, title: "测试", questions: [
      { id: "q1", type: "decision", prompt: "x" },
      { id: "q2", type: "sql", prompt: "x" },
      { id: "q3", type: "writing", prompt: "x" },
    ] };
    const unreviewed: Record<string, SkipQuizRegistryEntry> = { "U1-SKIP": { ...fake, reviewed: false } };
    expect(getReviewedSkipQuiz("U1-SKIP", unreviewed)).toBeUndefined();
    const reviewed: Record<string, SkipQuizRegistryEntry> = { "U1-SKIP": { ...fake, reviewed: true } };
    expect(getReviewedSkipQuiz("U1-SKIP", reviewed)?.questions).toHaveLength(3);
    const missingWriting: Record<string, SkipQuizRegistryEntry> = {
      "U1-SKIP": { ...fake, reviewed: true, questions: fake.questions.slice(0, 2) },
    };
    expect(getReviewedSkipQuiz("U1-SKIP", missingWriting)).toBeUndefined();
  });
});

describe("第 1 章单元解锁视图", () => {
  it("阶段 1 已交付关卡的开放状态与原 statusesFor 一致", () => {
    const cases: Record<string, boolean>[] = [
      {},
      { "1-01": true },
      { "1-01": true, "1-03": true },
      { "1-01": true, "1-03": true, "1-06": true },
      { "1-01": true, "1-03": true, "1-06": true, "1-12": true },
    ];
    for (const m of cases) {
      const old = statusesFor(m);
      const view = chapterView(m);
      for (const id of SLICE_ORDER) expect(view.levels[id]).toBe(old[id]);
    }
  });

  it("单元 1 按序号顺序解锁，未交付单元关卡为 not-delivered", () => {
    const view = chapterView({ "1-01": true });
    expect(view.levels["1-02"]).toBe("open");
    expect(view.levels["1-03"]).toBe("locked");
    expect(view.levels["1-07"]).toBe("not-delivered");
    const v3 = chapterView({});
    expect(v3.levels["1-02"]).toBe("locked");
    const v4 = chapterView({ "1-01": true, "1-02": true });
    expect(v4.levels["1-03"]).toBe("open");
  });

  it("跳级通过单元 1：单元 1 各关记为跳级完成，单元 1 记为完成，已掌握记录不变", () => {
    const view = chapterView({ "1-01": true }, [1]);
    expect(view.units["U1"]).toMatchObject({ status: "completed", completedBy: "skip" });
    expect(view.levels["1-01"]).toBe("mastered");
    expect(view.levels["1-03"]).toBe("skip-completed");
    expect(view.levels["1-06"]).toBe("skip-completed");
    expect(view.units["U2"].status).toBe("not-delivered");
    expect(view.levels["1-12"]).toBe("not-delivered");
  });

  it("Boss 只在单元 6 完成后打开；跳级入口在题库未交付时为未开放", () => {
    expect(chapterView({}).boss.status).toBe("reserved");
    expect(chapterView({}, [6]).boss.status).toBe("open");
    const view = chapterView({});
    expect(skipEntryState(CHAPTER1_UNITS[0], view, false)).toBe("not-open");
    expect(skipEntryState(CHAPTER1_UNITS[0], view, true)).toBe("available");
    expect(skipEntryState(CHAPTER1_UNITS[1], view, true)).toBe("not-open");
  });
});

// 仅用于引擎测试的题目定义，不是正式题库，不进入内容文件或界面。
const quizU1: SkipQuizDef = {
  id: "U1-SKIP",
  unit: 1,
  title: "引擎测试用",
  questions: [
    { id: "t-d", type: "decision", prompt: "d" },
    { id: "t-s", type: "sql", prompt: "s" },
    { id: "t-w", type: "writing", prompt: "w" },
  ],
};
const required = ["decision", "sql", "writing"] as const;
const grader: SkipGrader = (_q, a) => ({ passed: a.ok === true, reason: a.ok === true ? undefined : "未达标" });

describe("单元跳级测验引擎", () => {
  let holder: SkipProgressHolder;
  beforeEach(() => { holder = {}; });

  it("无提示", () => {
    expect(skipTestHints()).toEqual([]);
  });

  it("状态区分：未开始 → 进行中 → 已离开 → 进行中 → 已通过", async () => {
    expect(skipStatusLabel(holder.skipTests?.["U1-SKIP"])).toBe("未开始");
    let rec = enterSkipTest(holder, quizU1);
    expect(skipStatusLabel(rec)).toBe("进行中");
    saveSkipDraft(holder, quizU1, "t-d", { answer: "草稿一" });
    rec = leaveSkipTest(holder, quizU1);
    expect(skipStatusLabel(rec)).toBe("已离开");
    rec = enterSkipTest(holder, quizU1);
    expect(skipStatusLabel(rec)).toBe("进行中");
    expect(restoreSkipAnswer(rec, "t-d")).toEqual({ answer: "草稿一" });
    for (const q of quizU1.questions) await submitSkipQuestion(holder, quizU1, q.id, { ok: true }, grader, required);
    expect(skipStatusLabel(holder.skipTests!["U1-SKIP"])).toBe("已通过");
  });

  it("草稿与已答题经 IndexedDB 存储接口保存后可续做", async () => {
    setProgressBackend(createMemoryBackend());
    const state: ProgressState = defaultProgress(metrics);
    enterSkipTest(state, quizU1);
    saveSkipDraft(state, quizU1, "t-s", { answer: "SELECT 1" });
    await submitSkipQuestion(state, quizU1, "t-d", { ok: true, answer: "答" }, grader, required);
    leaveSkipTest(state, quizU1);
    await saveProgress(state);
    const reloaded = await loadProgress();
    const rec = reloaded.skipTests!["U1-SKIP"];
    expect(rec.status).toBe("left");
    expect(restoreSkipAnswer(rec, "t-s")).toEqual({ answer: "SELECT 1" });
    expect(rec.results["t-d"].passed).toBe(true);
    expect(restoreSkipAnswer(rec, "t-d")).toEqual({ ok: true, answer: "答" });
    resetProgressBackend();
  });

  it("全过才记通过：部分提交、任一题未过都不通过", async () => {
    enterSkipTest(holder, quizU1);
    await submitSkipQuestion(holder, quizU1, "t-d", { ok: true }, grader, required);
    await submitSkipQuestion(holder, quizU1, "t-s", { ok: true }, grader, required);
    let rec = holder.skipTests!["U1-SKIP"];
    expect(rec.status).toBe("in_progress");
    expect(evaluateSkipTest(quizU1, rec, required).unsubmittedQuestionIds).toEqual(["t-w"]);
    await submitSkipQuestion(holder, quizU1, "t-w", { ok: false }, grader, required);
    rec = holder.skipTests!["U1-SKIP"];
    expect(rec.status).toBe("failed");
    expect(skipStatusLabel(rec)).toBe("已提交未通过");
    expect(passedSkipUnits(holder)).toEqual([]);
    // 再答未过的那一题，已通过的题保留
    await submitSkipQuestion(holder, quizU1, "t-w", { ok: true }, grader, required);
    rec = holder.skipTests!["U1-SKIP"];
    expect(rec.status).toBe("passed");
    expect(rec.reviewQueued).toBe(true);
    expect(passedSkipUnits(holder)).toEqual([1]);
  });

  it("题库缺少该单元要求的题型时不能通过", async () => {
    const noWriting: SkipQuizDef = { ...quizU1, questions: quizU1.questions.slice(0, 2) };
    for (const q of noWriting.questions) await submitSkipQuestion(holder, noWriting, q.id, { ok: true }, grader, required);
    const rec = holder.skipTests!["U1-SKIP"];
    expect(rec.status).not.toBe("passed");
    expect(evaluateSkipTest(noWriting, rec, required).missingTypes).toEqual(["writing"]);
  });

  it("同一道题的第二件事必须提交并判定（单元 6）", async () => {
    const u6: SkipQuizDef = {
      id: "U6-SKIP", unit: 6, title: "引擎测试用",
      questions: [
        { id: "u6-d", type: "decision", prompt: "d", secondPart: { id: "p2", prompt: "第二件事" } },
        { id: "u6-s", type: "sql", prompt: "s" },
        { id: "u6-p", type: "python", prompt: "p" },
      ],
    };
    const req = ["decision", "sql", "python"] as const;
    const noSecond: SkipGrader = () => ({ passed: true, secondPartSubmitted: false });
    for (const q of u6.questions) await submitSkipQuestion(holder, u6, q.id, {}, noSecond, req);
    expect(holder.skipTests!["U6-SKIP"].status).not.toBe("passed");
    const withSecond: SkipGrader = () => ({ passed: true, secondPartSubmitted: true, secondPartPassed: true });
    await submitSkipQuestion(holder, u6, "u6-d", {}, withSecond, req);
    expect(holder.skipTests!["U6-SKIP"].status).toBe("passed");
  });

  it("跳级通过后解锁视图记录单元完成", async () => {
    for (const q of quizU1.questions) await submitSkipQuestion(holder, quizU1, q.id, { ok: true }, grader, required);
    const view = chapterView({}, passedSkipUnits(holder));
    expect(view.units["U1"].completedBy).toBe("skip");
  });
});

describe("进度导入/导出（E3）", () => {
  function rich(): ProgressState {
    const s = defaultProgress(metrics);
    s.firstDecisionDone = true;
    s.firstDecisionChoice = "ask_firm";
    s.diagnosticDone = true;
    s.diagnosticDraft = { "D0-S1": "SELECT user_id FROM events" };
    s.reviewDone = true;
    s.reviewDraft = { who: "接待律师" };
    s.reviewVariantId = "B";
    s.levels["1-01"].mastered = true;
    s.levels["1-01"].draft = { retry: { active: false, current: "1-01-B", used: ["1-01-B"], fields: { who: "接待律师" } }, retryOk: true };
    s.levels["1-03"].draft = { sql: "SELECT 1", masteredOnRetry: true, retry: { active: false, current: "1-03-A", used: ["1-03-A"] } };
    s.levels["1-06"].draft = { essay: "作文草稿", s_audience: 4 };
    s.currentScreen = "1-03";
    enterSkipTest(s, quizU1);
    saveSkipDraft(s, quizU1, "t-w", { answer: "跳级草稿" });
    leaveSkipTest(s, quizU1);
    return s;
  }

  it("导出为规范 JSON，带格式标识与结构版本，往返一致", () => {
    const s = rich();
    const raw = exportProgress(s);
    const parsed = JSON.parse(raw);
    expect(parsed.format).toBe("qinglan-pm-progress");
    expect(parsed.schemaVersion).toBe(2);
    expect(parsed.version).toBe(1);
    const back = importProgress(raw);
    expect(back.levels).toEqual(s.levels);
    expect(back.diagnosticDraft).toEqual(s.diagnosticDraft);
    expect(back.reviewDraft).toEqual(s.reviewDraft);
    expect(back.reviewVariantId).toBe("B");
    expect(back.levels["1-03"].draft.masteredOnRetry).toBe(true);
    expect(back.skipTests).toEqual(s.skipTests);
    expect(back.currentScreen).toBe("1-03");
    expect(back.metrics).toEqual(s.metrics);
  });

  it("向下兼容阶段 1 旧版导出（无 format / schemaVersion / skipTests），导入后自动迁移", () => {
    const s = rich();
    delete s.skipTests;
    delete s.schemaVersion;
    delete s.migration;
    const legacy = JSON.stringify(s, null, 2);
    expect(JSON.parse(legacy).schemaVersion).toBeUndefined();
    const back = importProgress(legacy);
    expect(back.levels["1-01"].mastered).toBe(true);
    expect(back.levels["1-01"].draft).toEqual(s.levels["1-01"].draft);
    expect(back.levels["1-03"].draft).toEqual(s.levels["1-03"].draft);
    expect(back.migration?.stage2Unit1Done).toBe(true);
    expect(back.skipTests).toEqual({});
    expect(back.schemaVersion).toBe(2);
    expect(back.firstDecisionChoice).toBe("ask_firm");
  });

  it("非法 JSON 与结构损坏被拒绝，并给出中文错误", () => {
    expect(() => importProgress("{不是 json")).toThrow(/不是合法的 JSON/);
    expect(() => importProgress("[]")).toThrow(/不是进度对象/);
    expect(() => importProgress("null")).toThrow(/不是进度对象/);
    const s = rich();
    const mut = (f: (d: any) => void) => { const d = JSON.parse(exportProgress(s)); f(d); return JSON.stringify(d); };
    expect(() => importProgress(mut((d) => { d.version = 3; }))).toThrow(/版本不匹配/);
    expect(() => importProgress(mut((d) => { delete d.levels["1-06"]; }))).toThrow(/缺少关卡 1-06/);
    expect(() => importProgress(mut((d) => { d.levels = "x"; }))).toThrow(/缺少关卡进度/);
    expect(() => importProgress(mut((d) => { d.levels["1-01"].mastered = "yes"; }))).toThrow(/掌握记录/);
    expect(() => importProgress(mut((d) => { d.metrics.trust = "高"; }))).toThrow(/trust/);
    expect(() => importProgress(mut((d) => { d.levels["1-03"].draft = []; }))).toThrow(/草稿不是对象/);
    expect(() => importProgress(mut((d) => { d.skipTests = { "U9-SKIP": { status: "left" } }; }))).toThrow(/跳级测验编号无效/);
    expect(() => importProgress(mut((d) => { d.skipTests["U1-SKIP"].status = "done"; }))).toThrow(/状态无效/);
    expect(() => importProgress(mut((d) => { d.schemaVersion = 99; }))).toThrow(/更新版本/);
    expect(() => importProgress(mut((d) => { d.format = "other"; }))).toThrow(/不是本游戏的进度文件/);
    expect(() => importProgress(mut((d) => { d.company = "别的公司"; }))).toThrow(/公司名/);
  });
});

describe("E4 favicon 与 1-03/1-06 自评提示文案", () => {
  it("public/favicon.ico 是有效的 ICO 文件，index.html 引用它", () => {
    const p = resolve(root, "public/favicon.ico");
    expect(existsSync(p)).toBe(true);
    const buf = readFileSync(p);
    expect(buf.readUInt16LE(0)).toBe(0);
    expect(buf.readUInt16LE(2)).toBe(1);
    expect(buf.readUInt16LE(4)).toBeGreaterThanOrEqual(1);
    const html = readFileSync(resolve(root, "index.html"), "utf-8");
    expect(html).toMatch(/<link rel="icon" href="\.\/favicon\.ico"/);
  });

  it("1-03 与 1-06（含变体）自评提示说明结合自评量表与本机内容规则校验、不经由 AI 评分", () => {
    const main = readFileSync(resolve(root, "src/main.ts"), "utf-8");
    const slice = JSON.parse(readFileSync(resolve(root, "src/content/slice.json"), "utf-8"));
    const l106 = slice.levels["1-06"];
    const notes: string[] = [l106.selfAssessmentNote, ...l106.retryVariants.map((v: any) => v.selfAssessmentNote)];
    expect(notes).toHaveLength(3);
    const m = main.match(/text: "(这是自评[^"]*)"/);
    expect(m).toBeTruthy();
    for (const n of [...notes, m![1]]) {
      expect(n).toContain("结合自评量表与本机内容规则校验");
      expect(n).toContain("不经由 AI 评分");
      expect(n).not.toContain("尚未独立核对");
    }
    expect(main).not.toContain("尚未独立核对");
  });
});
