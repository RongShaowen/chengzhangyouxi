/**
 * 第 1 章按单元的解锁视图（底座）。
 * 阶段 1 的实际导航与解锁仍由 engine/unlock.ts 的 statusesFor 决定，本文件不改动它。
 * 规则：
 * - 已交付关卡之间，沿用阶段 1 切片顺序（未交付的中间关不挡下一关已交付的关）。
 * - 新交付的关卡按其在第 1 章中的前一关是否完成来解锁。
 * - 单元跳级测验通过：该单元各关记为“跳级完成”，并打开下一单元；不改变已掌握记录。
 * - 单元 6 完成后才进入 Boss；跳级不能跳过 Boss。
 */
import {
  CHAPTER1_UNITS,
  CHAPTER1_LEVEL_ORDER,
  CHAPTER1_BOSS,
  STAGE1_DELIVERED_LEVELS,
  isLevelDelivered,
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
  const stage1 = STAGE1_DELIVERED_LEVELS as readonly string[];

  const unitDone = (u: ChapterUnitEntry) =>
    skipSet.has(u.unit) || u.levels.every((l) => !!mastered[l.id]);
  const unitOpen = (u: ChapterUnitEntry) => {
    if (u.unit === 1) return true;
    const prev = CHAPTER1_UNITS[u.unit - 2];
    return unitDone(prev);
  };

  const completed = (id: string) => {
    const u = CHAPTER1_UNITS.find((x) => x.levels.some((l) => l.id === id));
    return !!mastered[id] || (!!u && skipSet.has(u.unit));
  };

  for (const u of CHAPTER1_UNITS) {
    const open = unitOpen(u);
    for (const l of u.levels) {
      if (!delivered(l.id)) {
        levels[l.id] = "not-delivered";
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
      let unlocked: boolean;
      const s = stage1.indexOf(l.id);
      if (s >= 0) {
        // 阶段 1 已交付关卡：沿用切片顺序，不受单元完成判定影响
        unlocked = s === 0 || completed(stage1[s - 1]);
      } else if (!open) {
        levels[l.id] = "locked";
        continue;
      } else {
        const pos = CHAPTER1_LEVEL_ORDER.indexOf(l.id);
        unlocked = pos === 0 || completed(CHAPTER1_LEVEL_ORDER[pos - 1]);
      }
      levels[l.id] = unlocked ? "open" : "locked";
    }
    const anyDelivered = u.levels.some((l) => delivered(l.id));
    let status: ChapterUnitStatus;
    let completedBy: "levels" | "skip" | null = null;
    if (skipSet.has(u.unit)) {
      status = "completed";
      completedBy = "skip";
    } else if (u.levels.every((l) => !!mastered[l.id])) {
      status = "completed";
      completedBy = "levels";
    } else if (u.levels.some((l) => delivered(l.id) && (levels[l.id] === "open" || levels[l.id] === "mastered"))) {
      status = "open";
    } else if (!anyDelivered) {
      status = "not-delivered";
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

export type SkipEntryState = "not-open" | "locked" | "available";

/** 跳级测验入口：题库未评审交付 → 未开放；单元未打开或已完成 → 锁定；否则可进入。 */
export function skipEntryState(
  unit: ChapterUnitEntry,
  view: ChapterView,
  quizReviewed: boolean,
): SkipEntryState {
  if (!quizReviewed) return "not-open";
  const u = view.units[unit.id];
  if (!u || u.status !== "open") return "locked";
  return "available";
}
