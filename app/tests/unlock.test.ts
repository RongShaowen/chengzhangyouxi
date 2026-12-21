import { describe, expect, it } from "vitest";
import { isUnlocked, statusesFor, UNIT1_ORDER, SKIPPED_IN_SLICE } from "../src/engine/unlock";

describe("unit 1 sequential unlock order", () => {
  it("opens only 1-01 at start", () => {
    const mastered = { "1-01": false, "1-02": false, "1-03": false, "1-04": false, "1-05": false, "1-06": false };
    expect(isUnlocked("1-01", mastered)).toBe(true);
    expect(isUnlocked("1-02", mastered)).toBe(false);
    expect(isUnlocked("1-03", mastered)).toBe(false);
    expect(isUnlocked("1-04", mastered)).toBe(false);
    expect(isUnlocked("1-05", mastered)).toBe(false);
    expect(isUnlocked("1-06", mastered)).toBe(false);
  });

  it("does not let undelivered unit-2 levels unlock or count as complete", () => {
    const mastered = { "1-01": true, "1-02": false, "1-03": false, "1-04": false, "1-05": false, "1-06": false };
    for (const id of SKIPPED_IN_SLICE) {
      expect(isUnlocked(id, mastered)).toBe(false);
    }
    const st = statusesFor(mastered);
    expect(st["1-02"]).toBe("open");
    expect(st["1-03"]).toBe("locked");
    expect(st["1-07"]).toBe("skipped-not-included");
  });

  it("follows 1-01 → 1-02 → 1-03 → 1-04 → 1-05 → 1-06 sequentially", () => {
    let mastered: Record<string, boolean> = { "1-01": true };
    expect(statusesFor(mastered)["1-02"]).toBe("open");
    expect(statusesFor(mastered)["1-03"]).toBe("locked");
    mastered = { ...mastered, "1-02": true };
    expect(statusesFor(mastered)["1-03"]).toBe("open");
    mastered = { ...mastered, "1-03": true };
    expect(statusesFor(mastered)["1-04"]).toBe("open");
    mastered = { ...mastered, "1-04": true };
    expect(statusesFor(mastered)["1-05"]).toBe("open");
    mastered = { ...mastered, "1-05": true };
    expect(statusesFor(mastered)["1-06"]).toBe("open");
    expect(UNIT1_ORDER).toEqual(["1-01", "1-02", "1-03", "1-04", "1-05", "1-06"]);
  });
});
