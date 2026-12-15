/** Stage-1 slice unlock: only among delivered levels 1-01 → 1-03 → 1-06 → 1-12. */

export const SLICE_ORDER = ["1-01", "1-03", "1-06", "1-12"] as const;
export type SliceId = (typeof SLICE_ORDER)[number];

export const SKIPPED_IN_SLICE = [
  "1-02",
  "1-04",
  "1-05",
  "1-07",
  "1-08",
  "1-09",
  "1-10",
  "1-11",
] as const;

export function nextSliceLevel(current: string): SliceId | null {
  const i = SLICE_ORDER.indexOf(current as SliceId);
  if (i < 0 || i === SLICE_ORDER.length - 1) return null;
  return SLICE_ORDER[i + 1];
}

export function isUnlocked(
  levelId: string,
  mastered: Record<string, boolean>,
): boolean {
  if ((SKIPPED_IN_SLICE as readonly string[]).includes(levelId)) {
    return false;
  }
  const i = SLICE_ORDER.indexOf(levelId as SliceId);
  if (i < 0) return false;
  if (i === 0) return true;
  const prev = SLICE_ORDER[i - 1];
  return !!mastered[prev];
}

export function statusesFor(
  mastered: Record<string, boolean>,
): Record<string, "open" | "locked" | "mastered" | "skipped-not-included"> {
  const out: Record<string, "open" | "locked" | "mastered" | "skipped-not-included"> = {};
  for (const id of SKIPPED_IN_SLICE) out[id] = "skipped-not-included";
  for (const id of SLICE_ORDER) {
    if (mastered[id]) out[id] = "mastered";
    else if (isUnlocked(id, mastered)) out[id] = "open";
    else out[id] = "locked";
  }
  return out;
}
