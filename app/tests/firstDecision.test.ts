import { describe, expect, it } from "vitest";
import content from "../src/content/slice.json";

describe("first meaningful decision", () => {
  it("1-01 opens with three investigation actions and distinct materials", () => {
    const level = (content.levels as any)["1-01"];
    expect(level.firstDecision.choices).toHaveLength(3);
    const ids = level.firstDecision.choices.map((c: any) => c.id);
    expect(ids).toEqual(["ask_firm", "see_tickets", "see_export_data"]);
    for (const c of level.firstDecision.choices) {
      expect(c.material.length).toBeGreaterThan(10);
      expect(c.blurb.length).toBeGreaterThan(5);
    }
    const mats = level.firstDecision.choices.map((c: any) => c.material);
    expect(new Set(mats).size).toBe(3);
    expect(JSON.stringify(content)).not.toMatch(/澄湾|北辰|电商|商家|买家|订单/);
  });
});
