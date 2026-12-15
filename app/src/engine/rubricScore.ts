export const DEFAULT_RUBRIC_SCORE = 4;

export function displayedRubricScore(raw: unknown): number {
  if (raw === undefined || raw === null || raw === "") return DEFAULT_RUBRIC_SCORE;
  const n = Number(raw);
  return Number.isFinite(n) ? n : DEFAULT_RUBRIC_SCORE;
}
