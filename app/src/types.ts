import type { SkipTestRecord } from "./engine/skipTest";

export type Metrics = {
  users: number;
  revenue: number;
  trust: number;
  morale: number;
  techDebt: number;
  cash: number;
};

export type LevelStatus = "locked" | "open" | "mastered" | "skipped-not-included";

export type HintState = {
  submissions: number;
  unlockedLevel: 0 | 1 | 2 | 3;
  highestViewed: 0 | 1 | 2 | 3;
  usedHint3: boolean;
};

export type LevelProgress = {
  status: LevelStatus;
  mastered: boolean;
  usedHint3OnMasteryAttempt: boolean;
  draft: Record<string, unknown>;
  hints: HintState;
  lastFeedback?: FeedbackBlocks;
};

export type FeedbackBlocks = {
  wrong: string;
  why: string;
  next: string;
  reaction?: string;
  metricsDelta?: Partial<Metrics>;
};

export type ProgressState = {
  version: 1;
  company: string;
  product: string;
  metrics: Metrics;
  firstDecisionDone: boolean;
  firstDecisionChoice?: string;
  diagnosticDone: boolean;
  diagnosticDraft: Record<string, unknown>;
  reviewDone: boolean;
  reviewDraft: Record<string, unknown>;
  reviewVariantId?: string;
  levels: Record<string, LevelProgress>;
  currentScreen: string;
  updatedAt: string;
  /** 阶段 2 起新增（可选）：进度结构版本。阶段 1 导出没有此字段，导入时按 1 处理。 */
  schemaVersion?: number;
  /** 阶段 2 起新增（可选）：单元跳级测验草稿与结果，键为 U1-SKIP…U6-SKIP。 */
  skipTests?: Record<string, SkipTestRecord>;
};

export const PROGRESS_SCHEMA_VERSION = 2;

export function emptyHintState(): HintState {
  return { submissions: 0, unlockedLevel: 0, highestViewed: 0, usedHint3: false };
}

export function defaultProgress(metrics: Metrics): ProgressState {
  const levels: Record<string, LevelProgress> = {};
  for (const id of ["1-01", "1-03", "1-06", "1-12"]) {
    levels[id] = {
      status: id === "1-01" ? "open" : "locked",
      mastered: false,
      usedHint3OnMasteryAttempt: false,
      draft: {},
      hints: emptyHintState(),
    };
  }
  return {
    version: 1,
    company: "清澜科技",
    product: "清澜助手",
    metrics: { ...metrics },
    firstDecisionDone: false,
    diagnosticDone: false,
    diagnosticDraft: {},
    reviewDone: false,
    reviewDraft: {},
    levels,
    currentScreen: "1-01",
    updatedAt: new Date().toISOString(),
  };
}
