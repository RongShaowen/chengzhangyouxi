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
  /** 阶段 2 起新增：掌握日期（ISO 字符串），用于 1/3/7/21 天复习起算。 */
  masteredAt?: string;
  /** 阶段 2 起新增：首次进入该关时的公司指标基线，用于按关结算防叠加。 */
  baselineMetrics?: Metrics;
  /** 阶段 2 起新增：本关是否已完成掌握结算（重做不再改指标）。 */
  settledOnMastery?: boolean;
};

export type FeedbackBlocks = {
  wrong: string;
  why: string;
  next: string;
  reaction?: string;
  metricsDelta?: Partial<Metrics>;
};

export type MigrationState = {
  stage2Unit1Done: boolean;
  migratedAt?: string;
  fromSchema?: number;
  noticeDismissed?: boolean;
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
  /** 阶段 2 起新增（可选）：一次性迁移标记。 */
  migration?: MigrationState;
  /** 阶段 2 起新增（可选）：单元 1 开始时的公司指标，用于跳级汇总补足结算。 */
  unit1StartMetrics?: Metrics;
};

export const PROGRESS_SCHEMA_VERSION = 2;

export function emptyHintState(): HintState {
  return { submissions: 0, unlockedLevel: 0, highestViewed: 0, usedHint3: false };
}

export function emptyLevelProgress(status: LevelStatus = "locked"): LevelProgress {
  return {
    status,
    mastered: false,
    usedHint3OnMasteryAttempt: false,
    draft: {},
    hints: emptyHintState(),
  };
}

export function defaultProgress(metrics: Metrics): ProgressState {
  const levels: Record<string, LevelProgress> = {};
  for (let i = 1; i <= 36; i++) {
    const id = "1-" + String(i).padStart(2, "0");
    levels[id] = emptyLevelProgress(id === "1-01" ? "open" : "locked");
  }
  const now = new Date().toISOString();
  return {
    version: 1,
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    company: "清澜科技",
    product: "清澜助手",
    metrics: { ...metrics },
    unit1StartMetrics: { ...metrics },
    firstDecisionDone: false,
    diagnosticDone: false,
    diagnosticDraft: {},
    reviewDone: false,
    reviewDraft: {},
    levels,
    skipTests: {},
    migration: {
      stage2Unit1Done: true,
      migratedAt: now,
      fromSchema: PROGRESS_SCHEMA_VERSION,
      noticeDismissed: true,
    },
    currentScreen: "1-01",
    updatedAt: now,
  };
}
