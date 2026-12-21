import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import type { FeedbackBlocks } from "../types";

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

export function createTableDb(
  SQL: SqlJsStatic,
  tableName: string,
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
  db.run("CREATE TABLE " + tableName + " (" + colDefs + ")");
  const placeholders = columns.map(() => "?").join(",");
  const stmt = db.prepare("INSERT INTO " + tableName + " VALUES (" + placeholders + ")");
  for (const row of rows) {
    stmt.run(row as any[]);
  }
  stmt.free();
  return db;
}

export function createEventsDb(
  SQL: SqlJsStatic,
  columns: string[],
  rows: unknown[][],
): Database {
  return createTableDb(SQL, "events", columns, rows);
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

export type ResultsMatchOptions = {
  /** 是否严格校验行序。排序题（如 1-05、U1-SKIP-2、U1-SKIP-B2）必须为 true。 */
  orderSensitive?: boolean;
};

export function resultsMatch(
  actual: SqlResult,
  expectedRows: unknown[][],
  expectedColumns?: string[],
  options?: ResultsMatchOptions,
): boolean {
  if (expectedColumns) {
    if (actual.columns.length !== expectedColumns.length) return false;
    for (let i = 0; i < expectedColumns.length; i++) {
      if (actual.columns[i].toLowerCase() !== expectedColumns[i].toLowerCase()) return false;
    }
  }
  if (actual.values.length !== expectedRows.length) return false;
  if (options?.orderSensitive) {
    const a = actual.values.map(rowKey);
    const b = expectedRows.map(rowKey);
    return a.every((k, i) => k === b[i]);
  }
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

export type SqlItemSpec = {
  id: string;
  tableName: string;
  columns: string[];
  visibleRows: unknown[][];
  hiddenRows: unknown[][];
  referenceSql: string;
  orderSensitive?: boolean;
  typicalErrors?: { title: string; sql: string; feedback: FeedbackBlocks }[];
};

export type SqlItemEvalResult = {
  ok: boolean;
  syntaxError?: string;
  visibleResult?: SqlResult;
  allResult?: SqlResult;
  expectedVisible?: SqlResult;
  expectedAll?: SqlResult;
  orderMismatch?: boolean;
  matchedError?: { title: string; feedback: FeedbackBlocks };
  feedback: FeedbackBlocks;
};

/**
 * 评测一道标准 SQL 题（样例数据 + 隐含判题行合集双跑，支持 orderSensitive 严格行序比对）。
 */
export function evaluateSqlItem(
  SQL: SqlJsStatic,
  item: SqlItemSpec,
  userSql: string,
): SqlItemEvalResult {
  const trimmed = userSql.trim();
  if (!trimmed) {
    return {
      ok: false,
      feedback: {
        wrong: "还没有写 SQL 查询语句。",
        why: "空查询无法得到表里的筛选或汇总结果。",
        next: "先对照上面的表结构写出 SELECT 与 FROM，再点击运行检查结果。",
      },
    };
  }

  const allRows = [...item.visibleRows, ...item.hiddenRows];
  const dbVis = createTableDb(SQL, item.tableName, item.columns, item.visibleRows);
  const dbAll = createTableDb(SQL, item.tableName, item.columns, allRows);
  try {
    const refVis = runQuery(dbVis, item.referenceSql);
    const refAll = runQuery(dbAll, item.referenceSql);
    if (!refVis.ok || !refAll.ok) {
      throw new Error("参考解运行失败：" + (!refVis.ok ? refVis.error : !refAll.ok ? refAll.error : ""));
    }

    const userVis = runQuery(dbVis, trimmed);
    if (!userVis.ok) {
      return {
        ok: false,
        syntaxError: userVis.error,
        feedback: {
          wrong: "SQL 语句没有运行起来：" + userVis.error,
          why: "语法、表名或列名有误时，数据库无法执行查询。",
          next: "先核对表名（" + item.tableName + "）和列名，再检查引号、逗号和关键字拼写。",
        },
      };
    }

    const userAll = runQuery(dbAll, trimmed);
    if (!userAll.ok) {
      return {
        ok: false,
        syntaxError: userAll.error,
        visibleResult: userVis.result,
        feedback: {
          wrong: "SQL 语句在完整测试集上运行失败：" + userAll.error,
          why: "查询在完整数据上出现了执行错误。",
          next: "检查表名、列名和过滤条件写法后重新运行。",
        },
      };
    }

    const opts: ResultsMatchOptions = { orderSensitive: !!item.orderSensitive };
    const colCountMatch =
      userVis.result.columns.length === refVis.result.columns.length &&
      userAll.result.columns.length === refAll.result.columns.length;
    const visOk = colCountMatch && resultsMatch(userVis.result, refVis.result.values, undefined, opts);
    const allOk = colCountMatch && resultsMatch(userAll.result, refAll.result.values, undefined, opts);

    if (visOk && allOk) {
      return {
        ok: true,
        visibleResult: userVis.result,
        allResult: userAll.result,
        expectedVisible: refVis.result,
        expectedAll: refAll.result,
        feedback: {
          wrong: "样例数据与隐含测试行全部通过" + (item.orderSensitive ? "（含排序顺序）" : "") + "。",
          why: "查询结果与题目要求的筛选、聚合与排序口径完全一致。",
          next: "以后遇到同类需求调查，先确认一行代表什么、筛选边界与排序规则再动笔写 SQL。",
        },
      };
    }

    // Check if it matches any typical error's output on visible+all
    if (item.typicalErrors) {
      for (const err of item.typicalErrors) {
        const eVis = runQuery(dbVis, err.sql);
        const eAll = runQuery(dbAll, err.sql);
        if (
          eVis.ok &&
          eAll.ok &&
          resultsMatch(userVis.result, eVis.result.values, undefined, opts) &&
          resultsMatch(userAll.result, eAll.result.values, undefined, opts)
        ) {
          return {
            ok: false,
            visibleResult: userVis.result,
            allResult: userAll.result,
            expectedVisible: refVis.result,
            expectedAll: refAll.result,
            matchedError: { title: err.title, feedback: err.feedback },
            feedback: err.feedback,
          };
        }
      }
    }

    // Check if unordered matches when orderSensitive is true (missing or wrong ORDER BY)
    const unorderedVisOk = colCountMatch && resultsMatch(userVis.result, refVis.result.values, undefined, { orderSensitive: false });
    const unorderedAllOk = colCountMatch && resultsMatch(userAll.result, refAll.result.values, undefined, { orderSensitive: false });
    if (item.orderSensitive && unorderedVisOk && unorderedAllOk) {
      const hasOrderBy = /\border\s+by\b/i.test(trimmed);
      return {
        ok: false,
        visibleResult: userVis.result,
        allResult: userAll.result,
        expectedVisible: refVis.result,
        expectedAll: refAll.result,
        orderMismatch: true,
        feedback: hasOrderBy
          ? {
              wrong: "结果里的行和数字都对，但排序顺序不对（可能是漏写了 DESC 或次级排序键）。",
              why: "题目要求按计数从高到低排序，并列时按 firm_id 升序排列；排序方向反了或次级键不对，都会导致排在前面的律所不对。",
              next: "检查 ORDER BY 后的排序字段、DESC 方向以及并列时的 firm_id ASC。",
            }
          : {
              wrong: "没有写 ORDER BY，结果没有按题目要求从高到低排序。",
              why: "数据库不保证无 ORDER BY 时的返回顺序，无法稳定找出排在最前面的重度律所。",
              next: "在查询末尾补上 ORDER BY 计数列 DESC, firm_id ASC。",
            },
      };
    }

    return {
      ok: false,
      visibleResult: userVis.result,
      allResult: userAll.result,
      expectedVisible: refVis.result,
      expectedAll: refAll.result,
      feedback: {
        wrong: visOk
          ? "样例数据结果对了，但隐含测试行（边界日期、额外标签或重复记录）没有通过。"
          : "查询结果与题目要求不一致（共返回 " + userVis.result.values.length + " 行，期望 " + refVis.result.values.length + " 行）。",
        why: "可能漏了日期起止边界（含起止两天）、漏了去重 DISTINCT、筛选标签不全，或分组/计数口径有偏差。",
        next: "逐条核对题目里的表名、标签条件、日期起止边界、去重与分组排序要求，改完再运行。",
      },
    };
  } finally {
    dbVis.close();
    dbAll.close();
  }
}
