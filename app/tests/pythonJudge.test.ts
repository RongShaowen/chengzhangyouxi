import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import content from "../src/content/slice.json";
import { expectedOrganize, organizeMatches, countFailMatches } from "../src/engine/pythonJudge";

function runPy(setup: string, fnCode: string, call: string): { ok: boolean; result?: unknown; error?: string } {
  const code = setup + "\n" + fnCode + "\nresult = " + call + "\nimport json\nprint('__QL__' + json.dumps(result, ensure_ascii=False))\n";
  const res = spawnSync("python3", ["-c", code], { encoding: "utf-8" });
  if (res.status !== 0) {
    return { ok: false, error: (res.stderr || res.stdout || "").trim() };
  }
  const line = res.stdout.split("\n").find((l) => l.startsWith("__QL__"));
  if (!line) return { ok: false, error: "no result line" };
  return { ok: true, result: JSON.parse(line.slice("__QL__".length)) };
}

describe("Python judge", () => {
  it("1-12 reference passes and two typical wrong solutions are rejected", () => {
    const level = (content.levels as any)["1-12"];
    const setup = "items = " + JSON.stringify(level.items);
    const expected = expectedOrganize(level.items);
    const ref = runPy(setup, level.reference, "organize_feedback(items)");
    expect(ref.ok).toBe(true);
    expect(organizeMatches(ref.result, expected)).toBe(true);
    const w1 = runPy(setup, level.wrong[0], "organize_feedback(items)");
    expect(w1.ok).toBe(true);
    expect(organizeMatches(w1.result, expected)).toBe(false);
    const w2 = runPy(setup, level.wrong[1], "organize_feedback(items)");
    expect(w2.ok).toBe(true);
    expect(organizeMatches(w2.result, expected)).toBe(false);
  });

  it("D0-P2 reference passes and wrong solutions are rejected", () => {
    const item = (content.diagnostic as any).items.find((i: any) => i.id === "D0-P2");
    const setup = "logs = ['ok', 'fail', None, 'fail']";
    const ref = runPy(setup, item.reference, "count_fail(logs)");
    expect(ref.ok).toBe(true);
    expect(countFailMatches(ref.result, 2)).toBe(true);
    const w1 = runPy(setup, item.wrong[0], "count_fail(logs)");
    expect(w1.ok).toBe(true);
    expect(countFailMatches(w1.result, 2)).toBe(false);
    const w2 = runPy(setup, item.wrong[1], "count_fail(logs)");
    expect(w2.ok).toBe(true);
    expect(countFailMatches(w2.result, 2)).toBe(false);
  });
});
