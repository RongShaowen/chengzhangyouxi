/** Python result checking used by Worker runner and Node tests. */

export type OrganizeRow = {
  text: string;
  fact: string;
  user_explain: string;
  our_guess: string;
  missing: boolean;
};

export function expectedOrganize(items: { text: string; kind: string }[]): OrganizeRow[] {
  const result: OrganizeRow[] = [];
  for (const item of items) {
    const row: OrganizeRow = {
      text: item.text,
      fact: "",
      user_explain: "",
      our_guess: "",
      missing: item.text === "",
    };
    if (item.text !== "" && (item.kind === "fact" || item.kind === "user_explain" || item.kind === "our_guess")) {
      row[item.kind] = item.text;
    }
    result.push(row);
  }
  return result;
}

export function organizeMatches(actual: unknown, expected: OrganizeRow[]): boolean {
  if (!Array.isArray(actual) || actual.length !== expected.length) return false;
  for (let i = 0; i < expected.length; i++) {
    const a = actual[i] as Record<string, unknown>;
    const e = expected[i];
    if (!a || typeof a !== "object") return false;
    if (String(a.text ?? "") !== e.text) return false;
    if (String(a.fact ?? "") !== e.fact) return false;
    if (String(a.user_explain ?? "") !== e.user_explain) return false;
    if (String(a.our_guess ?? "") !== e.our_guess) return false;
    if (Boolean(a.missing) !== e.missing) return false;
  }
  return true;
}

export function countFailMatches(actual: unknown, expected: number): boolean {
  return Number(actual) === expected;
}

/** Node-side execution for tests (not the browser Worker). */
export function runPythonNode(code: string, expr: string): unknown {
  // Delegated via child_process in tests; this is a placeholder type helper.
  return null;
}
