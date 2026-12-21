/**
 * 单元跳级测验引擎（设计 4.2）。
 * - 多题型组合（决策/改写、SQL、Python、写作/量表）；该单元要求的每一种题型、每一道题都通过，才记为通过。
 * - 无提示：跳级测验不提供三级提示。
 * - 支持中途保存草稿与续做；状态区分 未开始 / 进行中 / 已离开 / 已通过（另有 已提交未通过）。
 * 本文件不包含任何题目内容；题目由内容 JSON 提供，判题由调用方注入。
 */

export type SkipQuestionType = "decision" | "rewrite" | "sql" | "python" | "writing" | "rubric";

export type SkipQuestionDef = {
  id: string;
  type: SkipQuestionType;
  prompt: string;
  /** 同一道题里的第二件事（单元 6）：必须提交并判定，否则这道题不算通过。 */
  secondPart?: { id: string; prompt: string };
  [extra: string]: unknown;
};

export type SkipQuizDef = {
  id: string;
  unit: number;
  title: string;
  questions: SkipQuestionDef[];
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
  secondPartSubmitted?: boolean;
  secondPartPassed?: boolean;
};

export type SkipTestRecord = {
  quizId: string;
  unit: number;
  status: SkipStatus;
  /** 各题未提交草稿 */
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
};

export type SkipGrade = {
  passed: boolean;
  reason?: string;
  secondPartSubmitted?: boolean;
  secondPartPassed?: boolean;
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
  return {
    quizId: quiz.id,
    unit: quiz.unit,
    status: "not_started",
    drafts: {},
    submittedAnswers: {},
    results: {},
    attempts: 0,
  };
}

export function getSkipRecord(holder: SkipProgressHolder, quiz: SkipQuizDef): SkipTestRecord {
  if (!holder.skipTests) holder.skipTests = {};
  if (!holder.skipTests[quiz.id]) holder.skipTests[quiz.id] = emptySkipRecord(quiz);
  const rec = holder.skipTests[quiz.id];
  rec.drafts ||= {};
  rec.submittedAnswers ||= {};
  rec.results ||= {};
  return rec;
}

function now(at?: string) {
  return at || new Date().toISOString();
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
  if (!rec.currentQuestionId) {
    const next = quiz.questions.find((q) => !rec.results[q.id]?.submitted);
    rec.currentQuestionId = (next || quiz.questions[0])?.id;
  }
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
  if (!quiz.questions.some((q) => q.id === questionId)) throw new Error("跳级测验中没有这道题：" + questionId);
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
  missingTypes: SkipQuestionType[];
};

export function evaluateSkipTest(
  quiz: SkipQuizDef,
  rec: SkipTestRecord,
  requiredTypes: readonly SkipQuestionType[] = [],
): SkipEvaluation {
  const passedQuestionIds: string[] = [];
  const failedQuestionIds: string[] = [];
  const unsubmittedQuestionIds: string[] = [];
  for (const q of quiz.questions) {
    const r = rec.results[q.id];
    if (!r || !r.submitted) unsubmittedQuestionIds.push(q.id);
    else if (questionPassed(q, r)) passedQuestionIds.push(q.id);
    else failedQuestionIds.push(q.id);
  }
  const present = new Set(quiz.questions.map((q) => q.type));
  const missingTypes = requiredTypes.filter((t) => !present.has(t));
  const allSubmitted = quiz.questions.length > 0 && unsubmittedQuestionIds.length === 0;
  const passed =
    quiz.questions.length > 0 &&
    allSubmitted &&
    failedQuestionIds.length === 0 &&
    missingTypes.length === 0;
  return { passed, allSubmitted, passedQuestionIds, failedQuestionIds, unsubmittedQuestionIds, missingTypes };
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
  const q = quiz.questions.find((x) => x.id === questionId);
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
  const next = quiz.questions.find((x) => !rec.results[x.id]?.submitted);
  rec.currentQuestionId = next ? next.id : questionId;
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
