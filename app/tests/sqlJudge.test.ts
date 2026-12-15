import { describe, expect, it } from "vitest";
import {
  getSql,
  createEventsDb,
  runQuery,
  resultsMatch,
  scalarMatch,
  valuesMatchMultiset,
} from "../src/engine/sqlJudge";
import content from "../src/content/slice.json";

describe("SQL judge", () => {
  it("1-03 reference passes and typical wrong solutions are rejected", async () => {
    const level = (content.levels as any)["1-03"];
    const SQL = await getSql();
    const cols = level.schema.columns.map((c: any) => c.name);
    const db = createEventsDb(SQL, cols, level.schema.rows);
    const ref = runQuery(db, level.referenceSql);
    expect(ref.ok).toBe(true);
    if (ref.ok) {
      expect(resultsMatch(ref.result, level.expectedRows, level.expectedColumns)).toBe(true);
    }
    const w1 = runQuery(db, level.wrongSql[0]);
    expect(w1.ok).toBe(true);
    if (w1.ok) {
      expect(resultsMatch(w1.result, level.expectedRows, level.expectedColumns)).toBe(false);
    }
    const w2 = runQuery(db, level.wrongSql[1]);
    expect(w2.ok).toBe(true);
    if (w2.ok) {
      expect(resultsMatch(w2.result, level.expectedRows, level.expectedColumns)).toBe(false);
    }
  });

  it("D0-S2 uses hidden duplicate-user ask row so COUNT(*) wrong answer differs", async () => {
    const d = content.diagnostic as any;
    const SQL = await getSql();
    const cols = d.sqlSchema.columns.map((c: any) => c.name);
    const rows = [...d.sqlSchema.visibleRows, ...d.sqlSchema.hiddenRows];
    expect(rows).toContainEqual([5, "u1", "ask", "2026-03-03"]);
    const db = createEventsDb(SQL, cols, rows);
    const s2 = d.items.find((i: any) => i.id === "D0-S2");
    const ref = runQuery(db, s2.reference);
    expect(ref.ok).toBe(true);
    if (ref.ok) expect(scalarMatch(ref.result, 2)).toBe(true);
    const wrongCount = runQuery(db, s2.wrong[0]);
    expect(wrongCount.ok).toBe(true);
    if (wrongCount.ok) {
      expect(scalarMatch(wrongCount.result, 2)).toBe(false);
      expect(scalarMatch(wrongCount.result, 3)).toBe(true);
    }
    const wrongFilter = runQuery(db, s2.wrong[1]);
    expect(wrongFilter.ok).toBe(true);
    if (wrongFilter.ok) expect(scalarMatch(wrongFilter.result, 2)).toBe(false);
    const s1 = d.items.find((i: any) => i.id === "D0-S1");
    const r1 = runQuery(db, s1.reference);
    expect(r1.ok).toBe(true);
    if (r1.ok) expect(valuesMatchMultiset(r1.result, s1.expectedValues)).toBe(true);
    const wNoFilter = runQuery(db, s1.wrong[0]);
    expect(wNoFilter.ok).toBe(true);
    if (wNoFilter.ok) expect(valuesMatchMultiset(wNoFilter.result, s1.expectedValues)).toBe(false);
    const wBareAsk = runQuery(db, s1.wrong[1]);
    expect(wBareAsk.ok).toBe(false);
  });
});
