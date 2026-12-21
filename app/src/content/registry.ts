/**
 * 第 1 章按单元扩展的内容注册与加载底座。
 * 关卡内容（JSON）与引擎分离：阶段 1 切片 src/content/slice.json 与单元 1 新题 src/content/unit1-new.json
 * 共同组成单元 1（1-01 至 1-06）及遗留 1-12 的内容源；
 * src/content/chapter1.json 描述 6 个单元、36 关、各单元跳级测验和 Boss 预留，
 * src/content/skip-tests.json 登记评审通过的跳级测验题库。
 */
import slice from "./slice.json";
import unit1New from "./unit1-new.json";
import chapter1 from "./chapter1.json";
import skipTests from "./skip-tests.json";
import type { SkipQuizDef, SkipQuestionType } from "../engine/skipTest";

export type LevelType = "decision" | "sql" | "python" | "writing";

export type ChapterLevelEntry = {
  id: string;
  unit: number;
  type: LevelType;
  title: string;
  /** 在本单元内的序号（1–6） */
  indexInUnit: number;
};

export type ChapterUnitEntry = {
  unit: number;
  id: string;
  title: string;
  levels: ChapterLevelEntry[];
  skipTestId: string;
  skipRequiredTypes: SkipQuestionType[];
};

export type DeliveryStatus = "delivered" | "not-delivered";

/** 阶段 1 切片原已交付的关卡编号（保留常量供迁移兼容）。 */
export const STAGE1_DELIVERED_LEVELS = ["1-01", "1-03", "1-06", "1-12"] as const;

/** 单元 1 完整 6 关顺序。 */
export const UNIT1_LEVELS = ["1-01", "1-02", "1-03", "1-04", "1-05", "1-06"] as const;

/** 已交付关卡内容：关卡 id → 内容对象。 */
const LEVEL_CONTENT: Record<string, unknown> = {
  ...(slice.levels as Record<string, unknown>),
  ...(unit1New.levels as Record<string, unknown>),
};

export const CHAPTER1_UNITS: ChapterUnitEntry[] = (chapter1.units as any[]).map((u) => ({
  unit: u.unit,
  id: u.id,
  title: u.title,
  skipTestId: u.skipTest.id,
  skipRequiredTypes: u.skipTest.requiredTypes as SkipQuestionType[],
  levels: (u.levels as any[]).map((l, i) => ({
    id: l.id,
    unit: u.unit,
    type: l.type as LevelType,
    title: l.title,
    indexInUnit: i + 1,
  })),
}));

export const CHAPTER1_BOSS = chapter1.boss as { id: string; type: string; title: string; reserved: boolean };

export const CHAPTER1_LEVEL_ORDER: string[] = CHAPTER1_UNITS.flatMap((u) => u.levels.map((l) => l.id));

export function chapterLevel(id: string): ChapterLevelEntry | undefined {
  for (const u of CHAPTER1_UNITS) {
    const l = u.levels.find((x) => x.id === id);
    if (l) return l;
  }
  return undefined;
}

export function unitOfLevel(id: string): ChapterUnitEntry | undefined {
  return CHAPTER1_UNITS.find((u) => u.levels.some((l) => l.id === id));
}

export function isLevelDelivered(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(LEVEL_CONTENT, id);
}

/** 一个单元是否已整单元交付（该单元全部 6 关内容均已交付）。 */
export function isUnitDelivered(unitNum: number, delivered: (id: string) => boolean = isLevelDelivered): boolean {
  const u = CHAPTER1_UNITS.find((x) => x.unit === unitNum);
  if (!u) return false;
  return u.levels.every((l) => delivered(l.id));
}

export function levelDeliveryStatus(id: string): DeliveryStatus {
  return isLevelDelivered(id) ? "delivered" : "not-delivered";
}

export function getLevelContent<T = unknown>(id: string): T | undefined {
  return LEVEL_CONTENT[id] as T | undefined;
}

export function deliveredLevels(): string[] {
  return CHAPTER1_LEVEL_ORDER.filter(isLevelDelivered);
}

export function sliceContent() {
  return slice;
}

export type SkipQuizRegistryEntry = SkipQuizDef & { reviewed: boolean; summaryStory?: string };

const SKIP_REGISTRY = (skipTests as unknown as { quizzes: Record<string, SkipQuizRegistryEntry> }).quizzes || {};

export const SKIP_TEST_IDS = CHAPTER1_UNITS.map((u) => u.skipTestId);

export function skipTestUnit(skipId: string): ChapterUnitEntry | undefined {
  return CHAPTER1_UNITS.find((u) => u.skipTestId === skipId);
}

/**
 * 返回已登记且标记为评审通过的跳级测验题库；否则返回 undefined（界面显示尚未开放）。
 * 题库必须包含该单元要求的每一种题型，否则视为不可用。
 */
export function getReviewedSkipQuiz(
  skipId: string,
  registry: Record<string, SkipQuizRegistryEntry> = SKIP_REGISTRY,
): SkipQuizDef | undefined {
  const unit = skipTestUnit(skipId);
  const entry = registry[skipId];
  if (!unit || !entry || entry.reviewed !== true) return undefined;
  if (!Array.isArray(entry.questions) || entry.questions.length === 0) return undefined;
  const types = new Set(entry.questions.map((q) => q.type));
  if (!unit.skipRequiredTypes.every((t) => types.has(t))) return undefined;
  return {
    id: entry.id,
    unit: unit.unit,
    title: entry.title,
    questions: entry.questions,
    retakeQuestions: entry.retakeQuestions,
    summaryStory: entry.summaryStory,
  };
}

/** 结构自检：6 单元 × 6 关 = 36 关，编号连续，跳级测验 U1-SKIP…U6-SKIP，Boss 预留。 */
export function validateChapterStructure(): string[] {
  const problems: string[] = [];
  if (CHAPTER1_UNITS.length !== 6) problems.push("单元数不是 6");
  CHAPTER1_UNITS.forEach((u, i) => {
    if (u.unit !== i + 1) problems.push("单元序号不连续：" + u.unit);
    if (u.levels.length !== 6) problems.push(u.id + " 关卡数不是 6");
    if (u.skipTestId !== "U" + u.unit + "-SKIP") problems.push(u.id + " 跳级测验编号不符");
    u.levels.forEach((l, j) => {
      const expected = "1-" + String(i * 6 + j + 1).padStart(2, "0");
      if (l.id !== expected) problems.push(u.id + " 关卡编号不符：" + l.id);
    });
  });
  if (CHAPTER1_LEVEL_ORDER.length !== 36) problems.push("关卡总数不是 36");
  if (CHAPTER1_BOSS.id !== "BOSS1" || !CHAPTER1_BOSS.reserved) problems.push("Boss 预留缺失");
  for (const id of UNIT1_LEVELS) {
    if (!isLevelDelivered(id)) problems.push("单元 1 关卡内容缺失：" + id);
  }
  return problems;
}
