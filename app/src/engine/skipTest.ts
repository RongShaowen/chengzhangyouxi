/**
 * 单元跳级测验引擎（设计 5.1–5.8 & 制作人第 2 条裁定）。
 * - 多题型组合（决策、SQL、写作等）；该单元要求的每一种题型、每一道题都通过，才记为通过。
 * - 无提示：跳级测验不提供三级提示，不提供 AI 帮助。
 * - 支持中途保存草稿与续做；状态区分 未开始 / 进行中 / 已离开 / 已通过 / 已提交未通过。
 * - 同一轮重考保留已达标题型，未达标题型切换至重考套（如 U1-SKIP-B）；若套 B 仍有未达标，再重考时安全切回首套不致卡死。
 * - 所有重考与套 B 记录统一存在 skipTests["U1-SKIP"] 内，导出/导入往返无损。
 */

export type SkipQuestionType = "decision" | "rewrite" | "sql" | "python" | "writing" | "rubric";

export type SkipQuestionDef = {
  id: string;
  type: SkipQuestionType;
  prompt: string;
  /** 对应的重考题编号（位于 retakeQuestions 中） */
  retakeId?: string;
  /** 对应的首套题编号 */
  primaryId?: string;
  /** 同一道题里的第二件事（单元 6）：必须提交并判定，否则这道题不算通过。 */
  secondPart?: { id: string; prompt: string };
  [extra: string]: unknown;
};

export type SkipQuizDef = {
  id: string;
  unit: number;
  title: string;
  questions: SkipQuestionDef[];
  /** 重考套新题（如 U1-SKIP-B1/B2/B3） */
  retakeQuestions?: SkipQuestionDef[];
  summaryStory?: string;
};

export type SkipStatus = "not_started" | "in_progress" | "left" | "passed" | "failed";

export const SKIP_STATUS_LABEL: Record<SkipStatus, string> = {
  not_started: "未开始",
  in_progress: "进行中",
  left: "已离开",
  passed: "已通过",
  failed: "已提交未通过",
};

export type SkipQuestionResult = {
  submitted: boolean;
  passed: boolean;
  reason?: string;
  feedback?: { wrong: string; why: string; next: string };
  secondPartSubmitted?: boolean;
  secondPartPassed?: boolean;
  /** 标明是否包含自评提示（写作题） */
  selfAssessed?: boolean;
};

export type CarriedOverInfo = {
  fromAttempt: number;
  questionId: string;
};

export type SkipTestRecord = {
  quizId: string;
  unit: number;
  status: SkipStatus;
  /** 各题未提交草稿（键为具体题目 id，如 U1-SKIP-1 或 U1-SKIP-B1） */
  drafts: Record<string, Record<string, unknown>>;
  /** 各题提交时的作答（已答过的题保留） */
  submittedAnswers: Record<string, Record<string, unknown>>;
  results: Record<string, SkipQuestionResult>;
  currentQuestionId?: string;
  attempts: number;
  startedAt?: string;
  leftAt?: string;
  passedAt?: string;
  /** 通过后该单元各关记为跳级完成，仍进入复习 */
  reviewQueued?: boolean;
  /** 阶段 2 单元 1 起：每个题型槽位（以首套题 id 为槽位键）当前激活的题目 id（首套或套 B） */
  activeQuestionMap?: Record<string, string>;
  /** 阶段 2 单元 1 起：同一轮重考中沿用此前达标记录的槽位（键为首套题 id） */
  carriedOver?: Record<string, CarriedOverInfo>;
  /** 是否已完成跳级指标汇总结算 */
  metricsSettled?: boolean;
};

export type SkipGrade = {
  passed: boolean;
  reason?: string;
  feedback?: { wrong: string; why: string; next: string };
  secondPartSubmitted?: boolean;
  secondPartPassed?: boolean;
  selfAssessed?: boolean;
};

export type SkipGrader = (
  question: SkipQuestionDef,
  answer: Record<string, unknown>,
) => SkipGrade | Promise<SkipGrade>;

export type SkipProgressHolder = {
  skipTests?: Record<string, SkipTestRecord>;
};

/** 跳级测验不提供提示。 */
export const SKIP_TEST_HINTS_AVAILABLE = false;

export function skipTestHints(): never[] {
  return [];
}

export function emptySkipRecord(quiz: SkipQuizDef): SkipTestRecord {
  const activeQuestionMap: Record<string, string> = {};
  for (const q of quiz.questions) activeQuestionMap[q.id] = q.id;
  return {
    quizId: quiz.id,
    unit: quiz.unit,
    status: "not_started",
    drafts: {},
    submittedAnswers: {},
    results: {},
    attempts: 0,
    activeQuestionMap,
    carriedOver: {},
  };
}

export function getSkipRecord(holder: SkipProgressHolder, quiz: SkipQuizDef): SkipTestRecord {
  if (!holder.skipTests) holder.skipTests = {};
  if (!holder.skipTests[quiz.id]) holder.skipTests[quiz.id] = emptySkipRecord(quiz);
  const rec = holder.skipTests[quiz.id];
  rec.drafts ||= {};
  rec.submittedAnswers ||= {};
  rec.results ||= {};
  rec.carriedOver ||= {};
  if (!rec.activeQuestionMap) {
    rec.activeQuestionMap = {};
    for (const q of quiz.questions) rec.activeQuestionMap[q.id] = q.id;
  } else {
    for (const q of quiz.questions) {
      if (!rec.activeQuestionMap[q.id]) rec.activeQuestionMap[q.id] = q.id;
    }
  }
  return rec;
}

function now(at?: string) {
  return at || new Date().toISOString();
}

/** 根据题号在首套或重考套中查找题目定义。 */
export function findSkipQuestion(quiz: SkipQuizDef, questionId: string): SkipQuestionDef | undefined {
  return (
    quiz.questions.find((q) => q.id === questionId) ||
    (quiz.retakeQuestions || []).find((q) => q.id === questionId)
  );
}

/** 返回当前作答轮次中每个槽位激活的题目列表（按首套槽位顺序）。 */
export function getActiveSkipQuestions(quiz: SkipQuizDef, rec: SkipTestRecord): {
  slotId: string;
  question: SkipQuestionDef;
  carriedOver?: CarriedOverInfo;
}[] {
  return quiz.questions.map((primary) => {
    const activeId = rec.activeQuestionMap?.[primary.id] || primary.id;
    const question = findSkipQuestion(quiz, activeId) || primary;
    return {
      slotId: primary.id,
      question,
      carriedOver: rec.carriedOver?.[primary.id],
    };
  });
}

/** 进入或续做：未开始 → 进行中；已离开 → 进行中（草稿与已答题保留）。 */
export function enterSkipTest(holder: SkipProgressHolder, quiz: SkipQuizDef, at?: string): SkipTestRecord {
  const rec = getSkipRecord(holder, quiz);
  if (rec.status === "not_started") {
    rec.status = "in_progress";
    rec.startedAt = now(at);
    rec.attempts += 1;
  } else if (rec.status === "left" || rec.status === "failed") {
    rec.status = "in_progress";
  }
  const active = getActiveSkipQuestions(quiz, rec);
  if (!rec.currentQuestionId || !active.some((a) => a.question.id === rec.currentQuestionId)) {
    const next = active.find((a) => !rec.results[a.question.id]?.submitted);
    rec.currentQuestionId = (next || active[0])?.question.id;
  }
  return rec;
}

/**
 * 同一轮重考（制作人第 2 条裁定 & flow.md 5.6.1）：
 * - 已提交且达标的题型保留达标结果，记录到 carriedOver，不要求重做；
 * - 未达标或未提交的题型切换到另一套题（首套 → 套 B；若套 B 仍未达标则安全切回首套，绝不卡死）；
 * - 三种题型全部达标才记为通过。
 */
export function startSkipRetake(holder: SkipProgressHolder, quiz: SkipQuizDef, at?: string): SkipTestRecord {
  const rec = getSkipRecord(holder, quiz);
  if (rec.status === "passed") return rec;
  const fromAttempt = Math.max(1, rec.attempts || 1);
  rec.carriedOver ||= {};
  rec.activeQuestionMap ||= {};

  let firstTodo: string | undefined;
  for (const primary of quiz.questions) {
    const curId = rec.activeQuestionMap[primary.id] || primary.id;
    const curQ = findSkipQuestion(quiz, curId) || primary;
    const res = rec.results[curId];
    if (questionPassed(curQ, res)) {
      // 保留已达标题型
      if (!rec.carriedOver[primary.id]) {
        rec.carriedOver[primary.id] = { fromAttempt, questionId: curId };
      }
      rec.activeQuestionMap[primary.id] = curId;
    } else {
      // 未达标题型换同目标新题；若已在套 B 仍未达标则安全切回首套，绝不卡死
      const retakeQ = (quiz.retakeQuestions || []).find(
        (rq) => rq.id === primary.retakeId || rq.primaryId === primary.id || rq.type === primary.type,
      );
      const nextId = retakeQ && curId === primary.id ? retakeQ.id : primary.id;
      rec.activeQuestionMap[primary.id] = nextId;
      delete rec.carriedOver[primary.id];
      delete rec.results[nextId];
      delete rec.submittedAnswers[nextId];
      delete rec.drafts[nextId];
      if (!firstTodo) firstTodo = nextId;
    }
  }

  rec.attempts = fromAttempt + 1;
  rec.status = "in_progress";
  rec.startedAt = rec.startedAt || now(at);
  if (firstTodo) rec.currentQuestionId = firstTodo;
  return rec;
}

/** 中途离开：进行中 → 已离开，草稿保留。 */
export function leaveSkipTest(holder: SkipProgressHolder, quiz: SkipQuizDef, at?: string): SkipTestRecord {
  const rec = getSkipRecord(holder, quiz);
  if (rec.status === "in_progress") {
    rec.status = "left";
    rec.leftAt = now(at);
  }
  return rec;
}

export function saveSkipDraft(
  holder: SkipProgressHolder,
  quiz: SkipQuizDef,
  questionId: string,
  draft: Record<string, unknown>,
): SkipTestRecord {
  const rec = getSkipRecord(holder, quiz);
  if (!findSkipQuestion(quiz, questionId)) throw new Error("跳级测验中没有这道题：" + questionId);
  if (rec.status === "passed") return rec;
  rec.drafts[questionId] = { ...(rec.drafts[questionId] || {}), ...draft };
  if (rec.status === "not_started") {
    rec.status = "in_progress";
    rec.attempts += 1;
  }
  rec.currentQuestionId = questionId;
  return rec;
}

/** 续做时恢复：优先未提交草稿，否则上次提交的作答。 */
export function restoreSkipAnswer(
  rec: SkipTestRecord,
  questionId: string,
): Record<string, unknown> {
  return { ...(rec.submittedAnswers[questionId] || {}), ...(rec.drafts[questionId] || {}) };
}

function questionPassed(q: SkipQuestionDef, r: SkipQuestionResult | undefined): boolean {
  if (!r || !r.submitted || !r.passed) return false;
  if (q.secondPart) return r.secondPartSubmitted === true && r.secondPartPassed === true;
  return true;
}

export type SkipEvaluation = {
  passed: boolean;
  allSubmitted: boolean;
  passedQuestionIds: string[];
  failedQuestionIds: string[];
  unsubmittedQuestionIds: string[];
  carriedOverQuestionIds: string[];
  missingTypes: SkipQuestionType[];
};

export function evaluateSkipTest(
  quiz: SkipQuizDef,
  rec: SkipTestRecord,
  requiredTypes: readonly SkipQuestionType[] = [],
): SkipEvaluation {
  const active = getActiveSkipQuestions(quiz, rec);
  const passedQuestionIds: string[] = [];
  const failedQuestionIds: string[] = [];
  const unsubmittedQuestionIds: string[] = [];
  const carriedOverQuestionIds: string[] = [];

  for (const slot of active) {
    const q = slot.question;
    const r = rec.results[q.id];
    if (!r || !r.submitted) unsubmittedQuestionIds.push(q.id);
    else if (questionPassed(q, r)) {
      passedQuestionIds.push(q.id);
      if (slot.carriedOver) carriedOverQuestionIds.push(q.id);
    } else failedQuestionIds.push(q.id);
  }
  const present = new Set(active.map((a) => a.question.type));
  const missingTypes = requiredTypes.filter((t) => !present.has(t));
  const allSubmitted = active.length > 0 && unsubmittedQuestionIds.length === 0;
  const passed =
    active.length > 0 &&
    allSubmitted &&
    failedQuestionIds.length === 0 &&
    missingTypes.length === 0;
  return {
    passed,
    allSubmitted,
    passedQuestionIds,
    failedQuestionIds,
    unsubmittedQuestionIds,
    carriedOverQuestionIds,
    missingTypes,
  };
}

/** 提交一道题。已通过的测验不再改动。返回该题结果与整体判定。 */
export async function submitSkipQuestion(
  holder: SkipProgressHolder,
  quiz: SkipQuizDef,
  questionId: string,
  answer: Record<string, unknown>,
  grader: SkipGrader,
  requiredTypes: readonly SkipQuestionType[] = [],
  at?: string,
): Promise<{ record: SkipTestRecord; result: SkipQuestionResult; evaluation: SkipEvaluation }> {
  const rec = getSkipRecord(holder, quiz);
  const q = findSkipQuestion(quiz, questionId);
  if (!q) throw new Error("跳级测验中没有这道题：" + questionId);
  if (rec.status === "passed") {
    return { record: rec, result: rec.results[questionId], evaluation: evaluateSkipTest(quiz, rec, requiredTypes) };
  }
  if (rec.status === "not_started" || rec.status === "left" || rec.status === "failed") {
    enterSkipTest(holder, quiz, at);
  }
  const grade = await grader(q, answer);
  const result: SkipQuestionResult = {
    submitted: true,
    passed: !!grade.passed,
    reason: grade.reason,
    feedback: grade.feedback,
    selfAssessed: grade.selfAssessed,
  };
  if (q.secondPart) {
    result.secondPartSubmitted = grade.secondPartSubmitted === true;
    result.secondPartPassed = grade.secondPartSubmitted === true && grade.secondPartPassed === true;
  }
  rec.results[questionId] = result;
  rec.submittedAnswers[questionId] = { ...answer };
  delete rec.drafts[questionId];
  const evaluation = evaluateSkipTest(quiz, rec, requiredTypes);
  if (evaluation.passed) {
    rec.status = "passed";
    rec.passedAt = now(at);
    rec.reviewQueued = true;
  } else if (evaluation.allSubmitted) {
    rec.status = "failed";
  } else {
    rec.status = "in_progress";
  }
  const active = getActiveSkipQuestions(quiz, rec);
  const next = active.find((a) => !rec.results[a.question.id]?.submitted);
  rec.currentQuestionId = next ? next.question.id : questionId;
  return { record: rec, result, evaluation };
}

export function skipStatusLabel(rec: SkipTestRecord | undefined): string {
  return SKIP_STATUS_LABEL[rec?.status || "not_started"];
}

export function passedSkipUnits(holder: SkipProgressHolder): number[] {
  const out: number[] = [];
  for (const rec of Object.values(holder.skipTests || {})) {
    if (rec.status === "passed") out.push(rec.unit);
  }
  return out.sort((a, b) => a - b);
}
