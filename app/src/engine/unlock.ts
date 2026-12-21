/**
 * 第 1 章单元 1 按序号顺序解锁：1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06。
 * （阶段 2 单元 1 接入后，不再沿用阶段 1 切片的 1-01 → 1-03 跳跃规则。）
 */

export const UNIT1_ORDER = ["1-01", "1-02", "1-03", "1-04", "1-05", "1-06"] as const;
export type Unit1Id = (typeof UNIT1_ORDER)[number];

/** 保留旧常量名供兼容引用，指向单元 1 当前顺序。 */
export const SLICE_ORDER = UNIT1_ORDER;
export type SliceId = Unit1Id;

/** 单元 2 尚未交付的关卡（1-07 至 1-11；1-12 保留切片遗留记录但单元 2 未交付前不开放）。 */
export const SKIPPED_IN_SLICE = [
  "1-07",
  "1-08",
  "1-09",
  "1-10",
  "1-11",
] as const;

export function nextSliceLevel(current: string): Unit1Id | null {
  const i = UNIT1_ORDER.indexOf(current as Unit1Id);
  if (i < 0 || i === UNIT1_ORDER.length - 1) return null;
  return UNIT1_ORDER[i + 1];
}

export function isUnlocked(
  levelId: string,
  mastered: Record<string, boolean>,
  unit1SkipPassed = false,
): boolean {
  const i = UNIT1_ORDER.indexOf(levelId as Unit1Id);
  if (i < 0) return false;
  if (unit1SkipPassed) return true;
  if (i === 0) return true;
  return UNIT1_ORDER.slice(0, i).every((prev) => !!mastered[prev]);
}

export function statusesFor(
  mastered: Record<string, boolean>,
  unit1SkipPassed = false,
): Record<string, "open" | "locked" | "mastered" | "skipped-not-included"> {
  const out: Record<string, "open" | "locked" | "mastered" | "skipped-not-included"> = {};
  for (const id of SKIPPED_IN_SLICE) out[id] = "skipped-not-included";
  for (const id of UNIT1_ORDER) {
    if (mastered[id]) out[id] = "mastered";
    else if (isUnlocked(id, mastered, unit1SkipPassed)) out[id] = "open";
    else out[id] = "locked";
  }
  out["1-12"] = mastered["1-12"] ? "mastered" : "locked";
  return out;
}
