/**
 * 第 1 章按单元的解锁视图（阶段 2 单元 1 起恢复按序号顺序解锁）。
 * 规则：
 * - 单元内按序号顺序解锁：1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06（不再沿用阶段 1 切片 1-01 → 1-03 跳跃规则）。
 * - 单元打开条件：单元已整单元交付，且前一单元记为完成（单元 1 始终打开）。
 * - 单元完成条件：单元内 6 关都掌握，或该单元跳级测验通过。
 * - 未交付单元绝不显示为已完成或进行中；老存档中已掌握的 1-12 保留 mastered 记录，但不使单元 2 完成或开放。
 * - 单元 6 完成后才进入 Boss；跳级不能跳过 Boss。
 */
import {
  CHAPTER1_UNITS,
  CHAPTER1_LEVEL_ORDER,
  CHAPTER1_BOSS,
  isLevelDelivered,
  isUnitDelivered,
  type ChapterUnitEntry,
} from "../content/registry";

export type ChapterLevelStatus =
  | "mastered"
  | "skip-completed"
  | "open"
  | "locked"
  | "not-delivered";

export type ChapterUnitStatus = "completed" | "open" | "locked" | "not-delivered";

export type ChapterView = {
  levels: Record<string, ChapterLevelStatus>;
  units: Record<string, { status: ChapterUnitStatus; completedBy: "levels" | "skip" | null; skipTestId: string }>;
  boss: { id: string; status: "locked" | "open" | "reserved" };
};

export function chapterView(
  mastered: Record<string, boolean>,
  skipPassedUnits: readonly number[] = [],
  delivered: (id: string) => boolean = isLevelDelivered,
): ChapterView {
  const levels: Record<string, ChapterLevelStatus> = {};
  const units: ChapterView["units"] = {};
  const skipSet = new Set(skipPassedUnits);

  const unitDone = (u: ChapterUnitEntry) =>
    skipSet.has(u.unit) || u.levels.every((l) => !!mastered[l.id]);
  const unitOpen = (u: ChapterUnitEntry) => {
    if (!isUnitDelivered(u.unit, delivered)) return false;
    if (u.unit === 1) return true;
    const prev = CHAPTER1_UNITS[u.unit - 2];
    return unitDone(prev);
  };

  const completed = (id: string) => {
    const u = CHAPTER1_UNITS.find((x) => x.levels.some((l) => l.id === id));
    return !!mastered[id] || (!!u && skipSet.has(u.unit));
  };

  for (const u of CHAPTER1_UNITS) {
    const uDelivered = isUnitDelivered(u.unit, delivered);
    const open = unitOpen(u);
    for (const l of u.levels) {
      if (!uDelivered) {
        // 阶段 1 切片遗留（如 1-12）：若已掌握则保留 mastered，否则在单元交付前不可进入
        levels[l.id] = mastered[l.id] ? "mastered" : "not-delivered";
        continue;
      }
      if (mastered[l.id]) {
        levels[l.id] = "mastered";
        continue;
      }
      if (skipSet.has(u.unit)) {
        levels[l.id] = "skip-completed";
        continue;
      }
      if (!open) {
        levels[l.id] = "locked";
        continue;
      }
      const idxInUnit = u.levels.findIndex((x) => x.id === l.id);
      const unlocked = u.levels.slice(0, idxInUnit).every((prev) => completed(prev.id));
      levels[l.id] = unlocked ? "open" : "locked";
    }

    let status: ChapterUnitStatus;
    let completedBy: "levels" | "skip" | null = null;
    if (!uDelivered) {
      status = "not-delivered";
    } else if (skipSet.has(u.unit)) {
      status = "completed";
      completedBy = "skip";
    } else if (u.levels.every((l) => !!mastered[l.id])) {
      status = "completed";
      completedBy = "levels";
    } else {
      status = open ? "open" : "locked";
    }
    units[u.id] = { status, completedBy, skipTestId: u.skipTestId };
  }

  const unit6 = CHAPTER1_UNITS[5];
  const boss = {
    id: CHAPTER1_BOSS.id,
    status: (unitDone(unit6) ? "open" : "reserved") as "locked" | "open" | "reserved",
  };
  return { levels, units, boss };
}

/** 统计第 1 章进度（仅计 1-01 至 1-36，排除 levels["review"] 等虚拟键）。分母固定为 36。 */
export function chapterProgressCount(
  mastered: Record<string, boolean>,
  skipPassedUnits: readonly number[] = [],
): { completed: number; total: number } {
  const skipSet = new Set(skipPassedUnits);
  let completed = 0;
  for (const u of CHAPTER1_UNITS) {
    for (const l of u.levels) {
      if (mastered[l.id] || skipSet.has(u.unit)) completed++;
    }
  }
  return { completed, total: CHAPTER1_LEVEL_ORDER.length };
}

export type SkipEntryState = "not-open" | "locked" | "available" | "completed";

/** 跳级测验入口：题库未评审交付或单元未交付 → 未开放；单元已完成 → completed；单元未打开 → 锁定；否则可进入。 */
export function skipEntryState(
  unit: ChapterUnitEntry,
  view: ChapterView,
  quizReviewed: boolean,
): SkipEntryState {
  const u = view.units[unit.id];
  if (!u || u.status === "not-delivered" || !quizReviewed) return "not-open";
  if (u.status === "completed") return "completed";
  if (u.status !== "open") return "locked";
  return "available";
}
