import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { defaultProgress, emptyHintState } from "../src/types";
import { exportProgress, importProgress } from "../src/engine/progressIO";
import {
  createMemoryBackend,
  loadProgress,
  saveProgress,
  setProgressBackend,
  resetProgressBackend,
} from "../src/engine/store";

describe("progress export/import", () => {
  it("round-trips export/import including drafts", () => {
    const state = defaultProgress({
      users: 1200, revenue: 8, trust: 60, morale: 65, techDebt: 30, cash: 18,
    });
    state.firstDecisionDone = true;
    state.firstDecisionChoice = "ask_firm";
    state.levels["1-01"].draft = { who: "接待律师", essay: "草稿" };
    state.levels["1-01"].hints = emptyHintState();
    state.diagnosticDraft = { "D0-S1": "SELECT 1" };
    const raw = exportProgress(state);
    const again = importProgress(raw);
    expect(again.firstDecisionChoice).toBe("ask_firm");
    expect(again.levels["1-01"].draft).toEqual({ who: "接待律师", essay: "草稿" });
    expect(again.diagnosticDraft["D0-S1"]).toBe("SELECT 1");
    expect(again.company).toBe("清澜科技");
  });
});

describe("autosave then reload", () => {
  beforeEach(() => { setProgressBackend(createMemoryBackend()); });
  afterEach(() => { resetProgressBackend(); });

  it("keeps unsubmitted draft after saveProgress and loadProgress", async () => {
    const state = defaultProgress({
      users: 1200, revenue: 8, trust: 60, morale: 65, techDebt: 30, cash: 18,
    });
    state.levels["1-06"].draft = {
      essay: "接待律师要把咨询记录导出来交给主办律师核对。",
      s_audience: 4,
      e_audience: "接待律师要把咨询记录导出来",
    };
    state.currentScreen = "1-06";
    await saveProgress(state);
    const reloaded = await loadProgress();
    expect(reloaded.currentScreen).toBe("1-06");
    expect(reloaded.levels["1-06"].draft.essay).toBe(
      "接待律师要把咨询记录导出来交给主办律师核对。",
    );
    expect(reloaded.levels["1-06"].draft.s_audience).toBe(4);
    expect(reloaded.levels["1-06"].draft.e_audience).toBe("接待律师要把咨询记录导出来");
  });
});
