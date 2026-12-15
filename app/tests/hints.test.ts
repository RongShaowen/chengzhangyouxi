import { describe, expect, it } from "vitest";
import { emptyHintState } from "../src/types";
import { canOpenHint, markHintOpened, unlockAfterSubmit, masteryBlockedByHint3 } from "../src/engine/hints";

describe("three-level hints", () => {
  it("blocks hints before first submit", () => {
    const h = emptyHintState();
    expect(canOpenHint(h, 1)).toBe(false);
    const opened = markHintOpened(h, 1);
    expect("error" in opened).toBe(true);
  });

  it("unlocks level 1 after first submit, 2 after view+submit, 3 after view+submit", () => {
    let h = emptyHintState();
    h = unlockAfterSubmit(h);
    expect(h.unlockedLevel).toBe(1);
    expect(canOpenHint(h, 1)).toBe(true);
    expect(canOpenHint(h, 2)).toBe(false);
    const v1 = markHintOpened(h, 1);
    expect("error" in v1).toBe(false);
    h = v1 as typeof h;
    h = unlockAfterSubmit(h);
    expect(h.unlockedLevel).toBe(2);
    const v2 = markHintOpened(h, 2);
    h = v2 as typeof h;
    h = unlockAfterSubmit(h);
    expect(h.unlockedLevel).toBe(3);
    const v3 = markHintOpened(h, 3);
    expect("error" in v3).toBe(false);
    expect((v3 as typeof h).usedHint3).toBe(true);
    expect(masteryBlockedByHint3(true)).toBe(true);
  });
});
