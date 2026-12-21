import { describe, expect, it, afterEach } from "vitest";
import unit1New from "../src/content/unit1-new.json";
import { getReviewedSkipQuiz, CHAPTER1_UNITS } from "../src/content/registry";
import { getSql, evaluateSqlItem, resultsMatch, type SqlItemSpec } from "../src/engine/sqlJudge";
import {
  gradeDecisionSteps,
  settlement102,
  settlement104,
  settlement105,
  createU1SkipGrader,
  SELF_ASSESSMENT_NOTICE,
  type DecisionStep,
} from "../src/engine/skipGrading";
import {
  enterSkipTest,
  leaveSkipTest,
  saveSkipDraft,
  submitSkipQuestion,
  startSkipRetake,
  getActiveSkipQuestions,
  evaluateSkipTest,
  skipTestHints,
  SKIP_TEST_HINTS_AVAILABLE,
  type SkipProgressHolder,
} from "../src/engine/skipTest";
import { chapterView, chapterProgressCount } from "../src/engine/chapterUnlock";
import { migrateStage1Progress } from "../src/engine/migration";
import { exportProgress, importProgress } from "../src/engine/progressIO";
import {
  PROGRESS_KEY,
  createMemoryBackend,
  setProgressBackend,
  resetProgressBackend,
  loadProgress,
} from "../src/engine/store";
import { emptyHintState, type ProgressState } from "../src/types";

const u1Quiz = getReviewedSkipQuiz("U1-SKIP")!;

describe("单元 1 全部 8 道 SQL 题：参考解全通过 + 全部 30 个典型错解全拒绝", () => {
  const l104 = unit1New.levels["1-04"];
  const l105 = unit1New.levels["1-05"];
  const skipS2 = u1Quiz.questions.find((q) => q.id === "U1-SKIP-2") as unknown as SqlItemSpec;
  const skipBS2 = (u1Quiz.retakeQuestions || []).find((q) => q.id === "U1-SKIP-B2") as unknown as SqlItemSpec;

  const all8: SqlItemSpec[] = [
    l104 as unknown as SqlItemSpec,
    ...(l104.retryVariants as unknown as SqlItemSpec[]),
    l105 as unknown as SqlItemSpec,
    ...(l105.retryVariants as unknown as SqlItemSpec[]),
    skipS2,
    skipBS2,
  ];

  it("共 8 道 SQL 题、合计恰好 30 个典型错解", () => {
    expect(all8).toHaveLength(8);
    const totalErrors = all8.reduce((sum, item) => sum + (item.typicalErrors?.length || 0), 0);
    expect(totalErrors).toBe(30);
  });

  for (const item of all8) {
    it(item.id + " 参考解通过，且其全部 " + (item.typicalErrors?.length || 0) + " 个典型错解均被拒绝并给出三段反馈", async () => {
      const SQL = await getSql();
      const refRes = evaluateSqlItem(SQL, item, item.referenceSql);
      expect(refRes.ok).toBe(true);

      for (const err of item.typicalErrors || []) {
        const res = evaluateSqlItem(SQL, item, err.sql);
        expect(res.ok, item.id + " 错解未被拒绝：" + err.title).toBe(false);
        expect(res.feedback.wrong.length).toBeGreaterThan(0);
        expect(res.feedback.why.length).toBeGreaterThan(0);
        expect(res.feedback.next.length).toBeGreaterThan(0);
      }
    });
  }

  it("sqlJudge resultsMatch：orderSensitive=true 严格校验行序，orderSensitive=false 不计行序", () => {
    const actual = { columns: ["firm_id", "cnt"], values: [["f1", 2], ["f2", 4]] };
    const expected = [["f2", 4], ["f1", 2]];
    expect(resultsMatch(actual, expected, undefined, { orderSensitive: false })).toBe(true);
    expect(resultsMatch(actual, expected)).toBe(true);
    expect(resultsMatch(actual, expected, undefined, { orderSensitive: true })).toBe(false);
  });
});

describe("1-02 决策（正题 + 变体 A/B）与跳级决策题（U1-SKIP-1 / U1-SKIP-B1）判分与按关结算", () => {
  const l102 = unit1New.levels["1-02"];
  const allDecisions: { id: string; steps: DecisionStep[] }[] = [
    { id: "1-02", steps: l102.steps as DecisionStep[] },
    ...(l102.retryVariants as any[]).map((v) => ({ id: v.id, steps: v.steps as DecisionStep[] })),
    { id: "U1-SKIP-1", steps: (u1Quiz.questions[0] as any).steps as DecisionStep[] },
    { id: "U1-SKIP-B1", steps: (u1Quiz.retakeQuestions![0] as any).steps as DecisionStep[] },
  ];

  for (const d of allDecisions) {
    it(d.id + "：全对 5/5 通过、4/5 通过、3/5 不通过", () => {
      const correctSel: Record<string, string> = {};
      for (const s of d.steps) {
        correctSel[String(s.stepNum)] = s.options.find((o) => o.isCorrect)!.key;
      }
      expect(gradeDecisionSteps(d.steps, correctSel)).toMatchObject({ score: 5, passed: true });

      const fourSel = { ...correctSel };
      fourSel["1"] = d.steps[0].options.find((o) => !o.isCorrect)!.key;
      expect(gradeDecisionSteps(d.steps, fourSel)).toMatchObject({ score: 4, passed: true });

      const threeSel = { ...fourSel };
      threeSel["2"] = d.steps[1].options.find((o) => !o.isCorrect)!.key;
      expect(gradeDecisionSteps(d.steps, threeSel)).toMatchObject({ score: 3, passed: false });
    });
  }

  it("1-02 / 1-04 / 1-05 按关结算与单元 1 末指标对齐（全 A：信任 68、士气 67，现金不变）", () => {
    // 1-02：A=+2 trust, B=+1 trust, C1=-1 trust, C2=+2 techDebt, D=0，均不扣现金
    const s102A = settlement102({ passed: true, usedHint3: false, usedHint12OrRetry: false, primaryErrorKind: null });
    const s102B = settlement102({ passed: true, usedHint3: false, usedHint12OrRetry: true, primaryErrorKind: null });
    const s102C1 = settlement102({ passed: false, usedHint3: false, usedHint12OrRetry: false, primaryErrorKind: "confirm_solution" });
    const s102C2 = settlement102({ passed: false, usedHint3: false, usedHint12OrRetry: false, primaryErrorKind: "unverified_fact" });
    const s102D = settlement102({ passed: true, usedHint3: true, usedHint12OrRetry: false, primaryErrorKind: null });

    expect(s102A.delta).toEqual({ trust: 2 });
    expect(s102B.delta).toEqual({ trust: 1 });
    expect(s102C1.delta).toEqual({ trust: -1 });
    expect(s102C2.delta).toEqual({ techDebt: 2 });
    expect(s102D.delta).toEqual({});
    for (const s of [s102A, s102B, s102C1, s102C2, s102D]) {
      expect(s.delta.cash).toBeUndefined();
      expect(s.delta.users).toBeUndefined();
      expect(s.delta.revenue).toBeUndefined();
    }

    const s104A = settlement104({ passed: true, usedHint3: false, usedHint12OrRetry: false });
    const s105A = settlement105({ passed: true, usedHint3: false, usedHint12OrRetry: false });
    // 全 A 单元末值：信任 60 + 2(1-02) + 2(1-03) + 2(1-04) + 2(1-06) = 68；士气 65 + 2(1-05) = 67
    const finalTrust = 60 + (s102A.delta.trust || 0) + 2 + (s104A.delta.trust || 0) + 2;
    const finalMorale = 65 + (s105A.delta.morale || 0);
    expect(finalTrust).toBe(68);
    expect(finalMorale).toBe(67);
  });
});

describe("跳级写作题（U1-SKIP-3 / U1-SKIP-B3）与自评口径", () => {
  const grader = createU1SkipGrader(getSql);
  const wPrimary = u1Quiz.questions.find((q) => q.id === "U1-SKIP-3")!;
  const wRetake = u1Quiz.retakeQuestions!.find((q) => q.id === "U1-SKIP-B3")!;

  const goodEssay =
    "使用清澜助手的律所接待律师与复核的主办律师在更新内部口径或遇到冷门地方规定时，需要助手明确标出口径版本或不编造法条编号。" +
    "完成标准：抽查 20 条回复都能核对到准确依据且不编造法条。" +
    "未验证假设：问题主要来自旧文件未清理或温度偏高，验证办法是抽查近两周 10 条日志核对检索结果。";

  for (const wq of [wPrimary, wRetake]) {
    it(wq.id + "：拒绝「见正文」与前缀截断，完整原文引用且 ≥4/5 通过并标明「这是自评，尚未独立核对」", async () => {
      const badSeeBody = await grader(wq, {
        essay: goodEssay,
        s_audience: 5, e_audience: "见正文",
        s_done: 5, e_done: "抽查 20 条回复都能核对到准确依据且不编造法条",
        s_hypothesis: 5, e_hypothesis: "问题主要来自旧文件未清理或温度偏高",
        s_no_fact: 5, e_no_fact: "未验证假设：问题主要来自旧文件未清理或温度偏高",
      });
      expect(badSeeBody.passed).toBe(false);
      expect(badSeeBody.reason).toContain(SELF_ASSESSMENT_NOTICE);

      const okRes = await grader(wq, {
        essay: goodEssay,
        s_audience: 4, e_audience: "使用清澜助手的律所接待律师与复核的主办律师在更新内部口径或遇到冷门地方规定时",
        s_done: 4, e_done: "抽查 20 条回复都能核对到准确依据且不编造法条",
        s_hypothesis: 5, e_hypothesis: "验证办法是抽查近两周 10 条日志核对检索结果",
        s_no_fact: 4, e_no_fact: "未验证假设：问题主要来自旧文件未清理或温度偏高",
      });
      expect(okRes.passed).toBe(true);
      expect(okRes.selfAssessed).toBe(true);
      expect(okRes.reason).toContain(SELF_ASSESSMENT_NOTICE);
    });
  }
});

describe("阶段 1 存档自动迁移与旧导出文件导入迁移（flow.md 第 2 节）", () => {
  afterEach(() => resetProgressBackend());

  function makeLegacyStage1Save(): ProgressState {
    return {
      version: 1,
      company: "清澜科技",
      product: "清澜助手",
      metrics: { users: 1200, revenue: 8, trust: 64, morale: 65, techDebt: 30, cash: 18 },
      firstDecisionDone: true,
      firstDecisionChoice: "ask_firm",
      diagnosticDone: true,
      diagnosticDraft: { "D0-S1": "SELECT user_id FROM events WHERE event_name='ask'" },
      reviewDone: true,
      reviewDraft: { answer: "复习草稿" },
      reviewVariantId: "B",
      levels: {
        "1-01": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: { keep: 1 }, hints: emptyHintState() },
        "1-03": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: { sql: "SELECT 1" }, hints: emptyHintState() },
        "1-06": { status: "open", mastered: false, usedHint3OnMasteryAttempt: true, draft: { essay: "我的草稿" }, hints: emptyHintState() },
        "1-12": { status: "mastered", mastered: true, usedHint3OnMasteryAttempt: false, draft: {}, hints: emptyHintState() },
        review: { status: "open", mastered: true, usedHint3OnMasteryAttempt: false, draft: { r: 1 }, hints: emptyHintState() },
      },
      currentScreen: "1-06",
      updatedAt: "2026-12-18T10:00:00.000Z",
    };
  }

  it("自动迁移补建缺失关、保留掌握与草稿、排除 levels[review]、补 masteredAt（不用 updatedAt）且幂等", async () => {
    const legacy = makeLegacyStage1Save();
    const map = new Map<string, ProgressState>([[PROGRESS_KEY, legacy]]);
    setProgressBackend(createMemoryBackend(map));

    const migratedAt = "2026-12-21T08:00:00.000Z";
    const loaded = await loadProgress(migratedAt);

    expect(loaded.schemaVersion).toBe(2);
    expect(loaded.migration?.stage2Unit1Done).toBe(true);
    expect(loaded.migration?.fromSchema).toBe(1);
    expect(loaded.migration?.migratedAt).toBe(migratedAt);

    // 保留已有掌握与草稿、usedHint3OnMasteryAttempt
    expect(loaded.levels["1-01"].mastered).toBe(true);
    expect(loaded.levels["1-01"].masteredAt).toBe(migratedAt);
    expect(loaded.levels["1-01"].masteredAt).not.toBe(legacy.updatedAt);
    expect(loaded.levels["1-03"].mastered).toBe(true);
    expect(loaded.levels["1-06"].mastered).toBe(false);
    expect(loaded.levels["1-06"].usedHint3OnMasteryAttempt).toBe(true);
    expect(loaded.levels["1-06"].draft).toEqual({ essay: "我的草稿" });
    expect(loaded.levels["1-12"].mastered).toBe(true);

    // 补建缺失关，按顺序解锁：1-01 已掌握 → 1-02 open；1-04/1-05/1-06 locked
    expect(loaded.levels["1-02"].status).toBe("open");
    expect(loaded.levels["1-04"].status).toBe("locked");
    expect(loaded.levels["1-05"].status).toBe("locked");
    expect(loaded.levels["1-06"].status).toBe("locked");
    expect(loaded.currentScreen).toBe("1-02");

    // 保留 levels["review"] 但绝不计入章节进度（只算 1-01、1-03、1-12 = 3/36）
    expect(loaded.levels["review"]).toBeTruthy();
    const masteredMap: Record<string, boolean> = {};
    for (const [id, lp] of Object.entries(loaded.levels)) masteredMap[id] = lp.mastered;
    expect(chapterProgressCount(masteredMap)).toEqual({ completed: 3, total: 36 });

    // 单元 2 仍为尚未交付，不因 1-12 已掌握而开放或完成
    const view = chapterView(masteredMap);
    expect(view.units["U2"].status).toBe("not-delivered");
    expect(view.levels["1-12"]).toBe("mastered");

    // 幂等：再次迁移不再改动
    const second = migrateStage1Progress(loaded, "2026-12-22T00:00:00.000Z");
    expect(second.migrated).toBe(false);
    expect(second.state.migration?.migratedAt).toBe(migratedAt);
  });

  it("旧阶段 1 导出文件通过 importProgress 导入时走同一套迁移", () => {
    const legacyJson = JSON.stringify(makeLegacyStage1Save());
    const imported = importProgress(legacyJson, "2026-12-21T09:00:00.000Z");
    expect(imported.schemaVersion).toBe(2);
    expect(imported.migration?.stage2Unit1Done).toBe(true);
    expect(imported.levels["1-02"].status).toBe("open");
    expect(imported.levels["1-01"].masteredAt).toBe("2026-12-21T09:00:00.000Z");
    expect(imported.reviewDone).toBe(true);
    expect(imported.reviewVariantId).toBe("B");
  });
});

describe("U1-SKIP 跳级测验：无提示、草稿续做、同轮重考保留已达标题型切套 B、套 B 失败不卡死、导出导入无损", () => {
  const grader = createU1SkipGrader(getSql);
  const reqTypes = CHAPTER1_UNITS[0].skipRequiredTypes;

  function correctDecisionAnswer(q: any) {
    const selections: Record<string, string> = {};
    for (const s of q.steps) {
      selections[String(s.stepNum)] = s.options.find((o: any) => o.isCorrect).key;
    }
    return { selections };
  }

  it("无提示，中途离开续做，部分达标后重考保留已达标题型并切换套 B，套 B 再失败可切回首套不卡死，全过完成单元 1 且导入导出无损", async () => {
    expect(SKIP_TEST_HINTS_AVAILABLE).toBe(false);
    expect(skipTestHints()).toEqual([]);

    const holder: SkipProgressHolder = {};
    enterSkipTest(holder, u1Quiz);

    // 1. 中途保存草稿并离开
    saveSkipDraft(holder, u1Quiz, "U1-SKIP-2", { sql: "SELECT 1", limitation: "草稿" });
    leaveSkipTest(holder, u1Quiz);
    expect(holder.skipTests!["U1-SKIP"].status).toBe("left");

    // 2. 续做：决策达标，SQL 不写 ORDER BY 失败，写作达标
    enterSkipTest(holder, u1Quiz);
    const d1 = u1Quiz.questions[0];
    const s2 = u1Quiz.questions[1] as any;
    const w3 = u1Quiz.questions[2];

    const r1 = await submitSkipQuestion(holder, u1Quiz, d1.id, correctDecisionAnswer(d1), grader, reqTypes);
    expect(r1.result.passed).toBe(true);

    // SQL 不写 ORDER BY（典型错解 4）
    const noOrderSql = s2.typicalErrors[3].sql;
    const r2 = await submitSkipQuestion(
      holder,
      u1Quiz,
      s2.id,
      { sql: noOrderSql, limitation: "不能证明所有律所都需要风险词标红按钮，这只是一周内部分律所的触发次数。" },
      grader,
      reqTypes,
    );
    expect(r2.result.passed).toBe(false);

    const essay =
      "使用清澜助手的律所接待律师与复核的主办律师在更新内部口径后，需要看清回复依据的口径版本号。" +
      "完成标准：抽查 15 条回复都能直接看到最新生效版本号。" +
      "未验证假设：混用旧口径是因为旧文件未清理，验证办法是抽查近一周 10 条检索日志。";
    const r3 = await submitSkipQuestion(
      holder,
      u1Quiz,
      w3.id,
      {
        essay,
        s_audience: 4, e_audience: "使用清澜助手的律所接待律师与复核的主办律师在更新内部口径后",
        s_done: 5, e_done: "抽查 15 条回复都能直接看到最新生效版本号",
        s_hypothesis: 4, e_hypothesis: "验证办法是抽查近一周 10 条检索日志",
        s_no_fact: 4, e_no_fact: "未验证假设：混用旧口径是因为旧文件未清理",
      },
      grader,
      reqTypes,
    );
    expect(r3.result.passed).toBe(true);
    expect(holder.skipTests!["U1-SKIP"].status).toBe("failed");

    // 3. 同一轮重考：决策与写作保留沿用，未达标的 SQL 切到 U1-SKIP-B2
    const recRetake = startSkipRetake(holder, u1Quiz);
    expect(recRetake.carriedOver?.["U1-SKIP-1"]?.fromAttempt).toBe(1);
    expect(recRetake.carriedOver?.["U1-SKIP-3"]?.fromAttempt).toBe(1);
    expect(recRetake.activeQuestionMap?.["U1-SKIP-2"]).toBe("U1-SKIP-B2");

    // 4. 若套 B 的 B2 仍然提交错解，再次重考时安全切回首套 U1-SKIP-2，绝不卡死
    const b2 = u1Quiz.retakeQuestions!.find((q) => q.id === "U1-SKIP-B2") as any;
    const rB2Fail = await submitSkipQuestion(
      holder,
      u1Quiz,
      b2.id,
      { sql: b2.typicalErrors[3].sql, limitation: "不能证明所有律所都需要自动发接待引导按钮，这只是一周内部分律所的发送次数。" },
      grader,
      reqTypes,
    );
    expect(rB2Fail.result.passed).toBe(false);
    expect(holder.skipTests!["U1-SKIP"].status).toBe("failed");

    // 切回首套再切到套 B 或直接再次重考切回 U1-SKIP-2
    const recSafe = startSkipRetake(holder, u1Quiz);
    expect(recSafe.activeQuestionMap?.["U1-SKIP-2"]).toBe("U1-SKIP-2");
    expect(recSafe.carriedOver?.["U1-SKIP-1"]).toBeTruthy();
    expect(recSafe.carriedOver?.["U1-SKIP-3"]).toBeTruthy();

    // 提交正确参考解 + 合格局限说明 → 三种题型全部达标 → 通过跳级测验！
    const rPass = await submitSkipQuestion(
      holder,
      u1Quiz,
      "U1-SKIP-2",
      {
        sql: s2.referenceSql,
        limitation: "不能证明所有律所都需要风险词自动标红按钮，因为这只统计了一周内部分律所的触发次数，不能代表全体律所的真实场景。",
      },
      grader,
      reqTypes,
    );
    expect(rPass.result.passed).toBe(true);
    expect(rPass.evaluation.passed).toBe(true);
    expect(rPass.evaluation.carriedOverQuestionIds).toEqual(["U1-SKIP-1", "U1-SKIP-3"]);
    expect(holder.skipTests!["U1-SKIP"].status).toBe("passed");
    expect(getActiveSkipQuestions(u1Quiz, holder.skipTests!["U1-SKIP"])).toHaveLength(3);
    expect(evaluateSkipTest(u1Quiz, holder.skipTests!["U1-SKIP"], reqTypes).passed).toBe(true);

    // 5. 导出/导入往返无损（所有套 B / 重考记录均存于 skipTests["U1-SKIP"] 内）
    const fullState: ProgressState = {
      version: 1,
      schemaVersion: 2,
      company: "清澜科技",
      product: "清澜助手",
      metrics: { users: 1200, revenue: 8, trust: 68, morale: 67, techDebt: 30, cash: 18 },
      firstDecisionDone: true,
      diagnosticDone: false,
      diagnosticDraft: {},
      reviewDone: false,
      reviewDraft: {},
      levels: {
        "1-01": { status: "open", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: emptyHintState() },
        "1-03": { status: "open", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: emptyHintState() },
        "1-06": { status: "open", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: emptyHintState() },
        "1-12": { status: "locked", mastered: false, usedHint3OnMasteryAttempt: false, draft: {}, hints: emptyHintState() },
      },
      skipTests: holder.skipTests,
      migration: { stage2Unit1Done: true, migratedAt: "2026-12-21T08:00:00.000Z", fromSchema: 2, noticeDismissed: true },
      currentScreen: "U1-SKIP",
      updatedAt: "2026-12-21T08:00:00.000Z",
    };
    const exported = exportProgress(fullState);
    const reimported = importProgress(exported);
    expect(reimported.skipTests?.["U1-SKIP"]).toEqual(holder.skipTests!["U1-SKIP"]);
  });
});
