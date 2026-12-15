import type { HintState } from "../types";

/** No hints before first submit; next tier after viewing previous and submitting again. */

export function canOpenHint(hints: HintState, level: 1 | 2 | 3): boolean {
  return hints.unlockedLevel >= level;
}

export function markHintOpened(
  hints: HintState,
  level: 1 | 2 | 3,
): HintState | { error: string } {
  if (!canOpenHint(hints, level)) {
    return {
      error: "这一级提示还不能打开。先提交一次，或看完上一级后再尝试一次。",
    };
  }
  const highestViewed = Math.max(hints.highestViewed, level) as 0 | 1 | 2 | 3;
  if (level === 3) {
    return { ...hints, highestViewed, usedHint3: true };
  }
  return { ...hints, highestViewed };
}

export function unlockAfterSubmit(hints: HintState): HintState {
  const submissions = hints.submissions + 1;
  const viewed = hints.highestViewed;
  let unlockedLevel = hints.unlockedLevel;
  if (submissions >= 1) unlockedLevel = Math.max(unlockedLevel, 1) as 0 | 1 | 2 | 3;
  if (viewed >= 1 && submissions >= 2) unlockedLevel = Math.max(unlockedLevel, 2) as 0 | 1 | 2 | 3;
  if (viewed >= 2 && submissions >= 3) unlockedLevel = Math.max(unlockedLevel, 3) as 0 | 1 | 2 | 3;
  return { ...hints, submissions, unlockedLevel };
}

export function masteryBlockedByHint3(usedHint3: boolean): boolean {
  return usedHint3;
}
