/**
 * 阶段 1 切片老存档自动迁移（stage2-unit1-flow.md 第 2 节）。
 * - 存储键沿用 qinglan-pm-stage1-progress。
 * - 掌握判定只看 levels[id].mastered，保留 usedHint3OnMasteryAttempt。
 * - 补建缺失关（1-01 至 1-36，如 1-02、1-04、1-05 等）。
 * - 保留 levels["review"] 虚拟键但绝不计入章节进度与单元完成判定。
 * - 保留原有草稿、提示、复习与诊断字段、公司指标。
 * - 迁移后 schemaVersion = 2，写入一次性标记 migration.stage2Unit1Done = true。
 * - 已掌握关若缺少 masteredAt，以迁移当天时间补齐（不用 updatedAt 代替）。
 * - 启动读取与旧文件导入走同一套迁移，幂等执行一次。
 */
import {
  emptyLevelProgress,
  emptyHintState,
  PROGRESS_SCHEMA_VERSION,
  type ProgressState,
} from "../types";
import { CHAPTER1_LEVEL_ORDER } from "../content/registry";
import { chapterView } from "./chapterUnlock";
import { passedSkipUnits } from "./skipTest";

export function needsStage2Unit1Migration(state: ProgressState): boolean {
  return state.migration?.stage2Unit1Done !== true;
}

export function migrateStage1Progress(
  input: ProgressState,
  nowIso?: string,
): { state: ProgressState; migrated: boolean } {
  if (!needsStage2Unit1Migration(input)) {
    return { state: input, migrated: false };
  }

  const migratedAt = nowIso || new Date().toISOString();
  const fromSchema = typeof input.schemaVersion === "number" ? input.schemaVersion : 1;

  // 深拷贝保留全部原有字段（包括 reviewDone、reviewDraft、reviewVariantId、diagnosticDone、diagnosticDraft、levels["review"] 等）
  const next: ProgressState = {
    ...input,
    version: 1,
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    company: input.company || "清澜科技",
    product: input.product || "清澜助手",
    metrics: { ...input.metrics },
    unit1StartMetrics: input.unit1StartMetrics ? { ...input.unit1StartMetrics } : { ...input.metrics },
    diagnosticDraft: { ...(input.diagnosticDraft || {}) },
    reviewDraft: { ...(input.reviewDraft || {}) },
    skipTests: input.skipTests ? structuredClone(input.skipTests) : {},
    levels: {},
    migration: {
      stage2Unit1Done: true,
      migratedAt,
      fromSchema,
      noticeDismissed: false,
    },
  };

  // 先原样保留非 1-01..1-36 的虚拟键（如 levels["review"]）
  for (const [k, v] of Object.entries(input.levels || {})) {
    if (!CHAPTER1_LEVEL_ORDER.includes(k)) {
      next.levels[k] = {
        ...v,
        draft: { ...(v.draft || {}) },
        hints: v.hints ? { ...v.hints } : emptyHintState(),
      };
    }
  }

  // 对 1-01 至 1-36：保留已有记录原值，缺关补建
  const masteredMap: Record<string, boolean> = {};
  for (const id of CHAPTER1_LEVEL_ORDER) {
    const existing = input.levels?.[id];
    if (existing) {
      const isMastered = Boolean(existing.mastered);
      masteredMap[id] = isMastered;
      next.levels[id] = {
        ...existing,
        mastered: isMastered,
        usedHint3OnMasteryAttempt: Boolean(existing.usedHint3OnMasteryAttempt),
        draft: { ...(existing.draft || {}) },
        hints: existing.hints ? { ...existing.hints } : emptyHintState(),
        // 无掌握日期时，以迁移当天补齐 masteredAt（不用 updatedAt）
        masteredAt: isMastered ? (existing.masteredAt || migratedAt) : existing.masteredAt,
        // 阶段 1 已掌握关视为已结算，记录当前指标为基线，之后重做不再改指标（flow.md 2.12）
        baselineMetrics: existing.baselineMetrics
          ? { ...existing.baselineMetrics }
          : isMastered
            ? { ...next.metrics }
            : undefined,
        settledOnMastery: existing.settledOnMastery ?? (isMastered ? true : undefined),
      };
    } else {
      masteredMap[id] = false;
      next.levels[id] = emptyLevelProgress("locked");
    }
  }

  // 按恢复后的序号解锁重算 status
  const view = chapterView(masteredMap, passedSkipUnits(next));
  for (const id of CHAPTER1_LEVEL_ORDER) {
    const st = view.levels[id];
    next.levels[id].status =
      st === "mastered"
        ? "mastered"
        : st === "open" || st === "skip-completed"
          ? "open"
          : "locked";
  }

  // currentScreen 修正（flow.md 2.6）：
  // 指向 D0、review、U1-SKIP 等非关卡页时保持不变；
  // 指向迁移后仍可进入或已掌握的单元 1 关时保持不变；
  // 指向迁移后未打开或尚未交付的关（如 1-12）时，改为当前第一道可进入且未掌握的关。
  const cur = next.currentScreen || "1-01";
  if (CHAPTER1_LEVEL_ORDER.includes(cur)) {
    const curView = view.levels[cur];
    const inUnit1 = /^1-0[1-6]$/.test(cur);
    const keep = inUnit1 && (curView === "open" || curView === "mastered" || curView === "skip-completed");
    if (!keep) {
      const firstOpen = CHAPTER1_LEVEL_ORDER.find(
        (id) => view.levels[id] === "open" && !next.levels[id].mastered,
      );
      next.currentScreen = firstOpen || "1-01";
    }
  }

  return { state: next, migrated: true };
}

/** 构造迁移一次性说明文案（flow.md 2.2）。 */
export function migrationNoticeText(state: ProgressState): string {
  const open102 = state.levels["1-01"]?.mastered;
  const tail = open102
    ? "切片当时没包含的 1-02、1-04、1-05 现在已开放，按顺序完成后，单元 1 才算全部完成。"
    : "切片当时没包含的 1-02、1-04、1-05 会按顺序打开，按顺序完成后，单元 1 才算全部完成。";
  return (
    "第 1 章现在按单元逐关开放。你在阶段 1 切片里已经掌握的关都保留「已掌握」，不用重做。" +
    tail
  );
}
