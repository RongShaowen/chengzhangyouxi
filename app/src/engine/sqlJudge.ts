import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";

let sqlPromise: Promise<SqlJsStatic> | null = null;

function defaultLocateFile(file: string): string {
  if (typeof window === "undefined") {
    return new URL("../../node_modules/sql.js/dist/" + file, import.meta.url).pathname;
  }
  // Always resolve against site root, not the hashed /assets/ module URL
  return new URL("./sqljs/" + file, window.location.href).href;
}

export async function getSql(locateFile?: (f: string) => string): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({ locateFile: locateFile ?? defaultLocateFile });
  }
  return sqlPromise;
}

export type SqlResult = {
  columns: string[];
  values: unknown[][];
};

export function createEventsDb(
  SQL: SqlJsStatic,
  columns: string[],
  rows: unknown[][],
): Database {
  const db = new SQL.Database();
  const colDefs = columns
    .map((c, i) => {
      const sample = rows[0]?.[i];
      const t = typeof sample === "number" ? "INTEGER" : "TEXT";
      return c + " " + t;
    })
    .join(", ");
  db.run("CREATE TABLE events (" + colDefs + ")");
  const placeholders = columns.map(() => "?").join(",");
  const stmt = db.prepare("INSERT INTO events VALUES (" + placeholders + ")");
  for (const row of rows) {
    stmt.run(row as any[]);
  }
  stmt.free();
  return db;
}

export function runQuery(
  db: Database,
  sql: string,
): { ok: true; result: SqlResult } | { ok: false; error: string } {
  try {
    const raw = db.exec(sql);
    if (!raw.length) {
      return { ok: true, result: { columns: [], values: [] } };
    }
    return {
      ok: true,
      result: { columns: raw[0].columns, values: raw[0].values as unknown[][] },
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

function normCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v);
}

function rowKey(row: unknown[]): string {
  return row.map(normCell).join("\0");
}

export function resultsMatch(
  actual: SqlResult,
  expectedRows: unknown[][],
  expectedColumns?: string[],
): boolean {
  if (expectedColumns) {
    if (actual.columns.length !== expectedColumns.length) return false;
    for (let i = 0; i < expectedColumns.length; i++) {
      if (actual.columns[i].toLowerCase() !== expectedColumns[i].toLowerCase()) return false;
    }
  }
  if (actual.values.length !== expectedRows.length) return false;
  const a = actual.values.map(rowKey).sort();
  const b = expectedRows.map(rowKey).sort();
  return a.every((k, i) => k === b[i]);
}

export function scalarMatch(actual: SqlResult, expected: number): boolean {
  if (actual.values.length !== 1 || actual.values[0].length !== 1) return false;
  return Number(actual.values[0][0]) === expected;
}

export function valuesMatchMultiset(actual: SqlResult, expectedValues: unknown[]): boolean {
  if (actual.columns.length !== 1) return false;
  const a = actual.values.map((r) => normCell(r[0])).sort();
  const b = expectedValues.map(normCell).sort();
  if (a.length !== b.length) return false;
  return a.every((k, i) => k === b[i]);
}
