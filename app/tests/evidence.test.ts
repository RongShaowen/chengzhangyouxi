import { describe, expect, it } from "vitest";
import { isValidEvidence, writingMastery } from "../src/engine/writing";

const essay = "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。";

describe("B3 evidence must be found in full", () => {
  it("rejects evidence whose prefix is in the essay but whose tail is not", () => {
    expect(isValidEvidence("接待律师要把咨询记录导出来，后面这句是编造的并不在作文中", essay)).toBe(false);
  });

  it("accepts a full excerpt and a quoted full excerpt", () => {
    expect(isValidEvidence("接待律师要把咨询记录导出来交给主办律师核对", essay)).toBe(true);
    expect(isValidEvidence("「抽查导出内容是咨询记录」", essay)).toBe(true);
  });

  it("still rejects 见正文", () => {
    expect(isValidEvidence("见正文", essay)).toBe(false);
    expect(isValidEvidence("「见正文」", essay)).toBe(false);
  });

  it("fake prefix evidence blocks mastery for 1-06 rubric", () => {
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: "接待律师要把咨询记录导出来，后面这句是编造的并不在作文中" })),
    });
    expect(r.mastered).toBe(false);
  });
});
