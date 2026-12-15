import { describe, expect, it } from "vitest";
import { writingMastery, isValidEvidence } from "../src/engine/writing";

describe("writing self-assessment evidence", () => {
  const essay =
    "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。";

  it("rejects empty essay and 见正文", () => {
    expect(isValidEvidence("见正文", essay)).toBe(false);
    expect(
      writingMastery({
        essay: "",
        scores: [],
        rubricIds: ["a"],
      }).mastered,
    ).toBe(false);
  });

  it("requires evidence excerpt and average >= 4", () => {
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const bad = writingMastery({
      essay,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: "见正文" })),
    });
    expect(bad.mastered).toBe(false);

    const good = writingMastery({
      essay,
      rubricIds: ids,
      scores: [
        { id: "audience", score: 5, evidence: "接待律师要把咨询记录导出来" },
        { id: "done", score: 4, evidence: "抽查导出内容是咨询记录" },
        { id: "hypothesis", score: 4, evidence: "检索没取到导出说明" },
        { id: "no_fact", score: 4, evidence: "验证办法是看失败会话检索结果" },
      ],
    });
    expect(good.mastered).toBe(true);
  });
});
