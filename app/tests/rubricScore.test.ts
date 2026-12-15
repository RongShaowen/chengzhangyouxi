import { describe, expect, it } from "vitest";
import { displayedRubricScore } from "../src/engine/rubricScore";
import { writingMastery } from "../src/engine/writing";

describe("displayed rubric score defaults", () => {
  it("uses 4 when draft score is unset", () => {
    expect(displayedRubricScore(undefined)).toBe(4);
    expect(displayedRubricScore(null)).toBe(4);
    expect(displayedRubricScore("")).toBe(4);
    expect(displayedRubricScore(5)).toBe(5);
  });

  it("writing mastery accepts unset scores as displayed 4 with evidence", () => {
    const essay = "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到，验证看失败会话。";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const result = writingMastery({
      essay,
      rubricIds: ids,
      scores: ids.map((id) => ({
        id,
        score: displayedRubricScore(undefined),
        evidence: id === "audience" ? "接待律师要把咨询记录导出来" : id === "done" ? "抽查导出内容是咨询记录" : id === "hypothesis" ? "检索没取到" : "验证看失败会话",
      })),
    });
    expect(result.mastered).toBe(true);
  });
});
