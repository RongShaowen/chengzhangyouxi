import { describe, expect, it } from "vitest";
import { isUnlocked, statusesFor, SLICE_ORDER, SKIPPED_IN_SLICE } from "../src/engine/unlock";

describe("slice unlock order", () => {
  it("opens only 1-01 at start", () => {
    const mastered = { "1-01": false, "1-03": false, "1-06": false, "1-12": false };
    expect(isUnlocked("1-01", mastered)).toBe(true);
    expect(isUnlocked("1-03", mastered)).toBe(false);
    expect(isUnlocked("1-06", mastered)).toBe(false);
    expect(isUnlocked("1-12", mastered)).toBe(false);
  });

  it("does not let skipped levels unlock or count as complete", () => {
    const mastered = { "1-01": true, "1-03": false, "1-06": false, "1-12": false };
    for (const id of SKIPPED_IN_SLICE) {
      expect(isUnlocked(id, mastered)).toBe(false);
    }
    const st = statusesFor(mastered);
    expect(st["1-02"]).toBe("skipped-not-included");
    expect(st["1-03"]).toBe("open");
  });

  it("follows 1-01 → 1-03 → 1-06 → 1-12", () => {
    let mastered: Record<string, boolean> = {
      "1-01": true,
      "1-03": false,
      "1-06": false,
      "1-12": false,
    };
    expect(statusesFor(mastered)["1-03"]).toBe("open");
    mastered = { ...mastered, "1-03": true };
    expect(statusesFor(mastered)["1-06"]).toBe("open");
    mastered = { ...mastered, "1-06": true };
    expect(statusesFor(mastered)["1-12"]).toBe("open");
    expect(SLICE_ORDER).toEqual(["1-01", "1-03", "1-06", "1-12"]);
  });
});
