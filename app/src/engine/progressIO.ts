import type { ProgressState } from "../types";
import { PROGRESS_SCHEMA_VERSION } from "../types";
import { migrateStage1Progress, needsStage2Unit1Migration } from "./migration";

export const PROGRESS_FORMAT = "qinglan-pm-progress";

const LEVEL_STATUSES = ["locked", "open", "mastered", "skipped-not-included"];
const SKIP_STATUSES = ["not_started", "in_progress", "left", "passed", "failed"];
const METRIC_KEYS = ["users", "revenue", "trust", "morale", "techDebt", "cash"];
const REQUIRED_LEVELS = ["1-01", "1-03", "1-06", "1-12"];

function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function bad(msg: string): never {
  throw new Error("进度文件结构损坏：" + msg);
}

/** 导出为规范 JSON：带格式标识与结构版本，同时保留阶段 1 的全部字段（version: 1）与阶段 2 迁移/跳级字段。 */
export function exportProgress(state: ProgressState): string {
  const out = {
    format: PROGRESS_FORMAT,
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    ...state,
    version: 1 as const,
    skipTests: state.skipTests || {},
  };
  return JSON.stringify(out, null, 2);
}

/**
 * 导入进度。接受：
 * - 阶段 1 旧版导出（没有 format / schemaVersion，version: 1），导入后自动执行阶段 2 单元 1 迁移；
 * - 阶段 2 导出（format: qinglan-pm-progress，schemaVersion ≤ 2），若尚未迁移同样执行同一套迁移；
 * 非法 JSON 或结构损坏时抛出带中文说明的错误；调用方不替换当前进度。
 */
export function importProgress(raw: string, nowIso?: string): ProgressState {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("进度文件不是合法的 JSON，无法导入。当前进度没有改变。");
  }
  if (!isObj(data)) throw new Error("进度文件不是进度对象，无法导入。当前进度没有改变。");

  if (data.format !== undefined && data.format !== PROGRESS_FORMAT) {
    throw new Error("这不是本游戏的进度文件。当前进度没有改变。");
  }
  if (data.version !== 1) throw new Error("进度文件版本不匹配。当前进度没有改变。");
  const schema = data.schemaVersion === undefined ? 1 : data.schemaVersion;
  if (typeof schema !== "number" || !Number.isInteger(schema) || schema < 1) {
    bad("结构版本号无效。当前进度没有改变。");
  }
  if ((schema as number) > PROGRESS_SCHEMA_VERSION) {
    throw new Error("进度文件来自更新版本的游戏（结构版本 " + schema + "），当前版本无法导入。当前进度没有改变。");
  }
  if (data.company !== undefined && data.company !== "清澜科技") {
    throw new Error("进度文件公司名不是清澜科技。当前进度没有改变。");
  }

  if (!isObj(data.metrics)) bad("缺少公司指标。当前进度没有改变。");
  for (const k of METRIC_KEYS) {
    if (typeof data.metrics[k] !== "number" || !Number.isFinite(data.metrics[k])) {
      bad("公司指标 " + k + " 不是数字。当前进度没有改变。");
    }
  }
  for (const k of ["firstDecisionDone", "diagnosticDone", "reviewDone"]) {
    if (typeof data[k] !== "boolean") bad("字段 " + k + " 不是布尔值。当前进度没有改变。");
  }
  for (const k of ["diagnosticDraft", "reviewDraft"]) {
    if (!isObj(data[k])) bad("字段 " + k + " 不是对象。当前进度没有改变。");
  }
  if (data.currentScreen !== undefined && typeof data.currentScreen !== "string") {
    bad("字段 currentScreen 不是文字。当前进度没有改变。");
  }
  if (!isObj(data.levels)) bad("缺少关卡进度。当前进度没有改变。");
  for (const id of REQUIRED_LEVELS) {
    if (!isObj(data.levels[id])) bad("缺少关卡 " + id + " 的进度。当前进度没有改变。");
  }
  for (const [id, lp] of Object.entries(data.levels)) {
    if (!isObj(lp)) bad("关卡 " + id + " 的进度不是对象。当前进度没有改变。");
    if (typeof lp.mastered !== "boolean") bad("关卡 " + id + " 的掌握记录不是布尔值。当前进度没有改变。");
    if (lp.status !== undefined && !LEVEL_STATUSES.includes(String(lp.status))) {
      bad("关卡 " + id + " 的状态无效。当前进度没有改变。");
    }
    if (lp.draft !== undefined && !isObj(lp.draft)) bad("关卡 " + id + " 的草稿不是对象。当前进度没有改变。");
    if (lp.hints !== undefined && !isObj(lp.hints)) bad("关卡 " + id + " 的提示记录不是对象。当前进度没有改变。");
  }

  if (data.skipTests !== undefined) {
    if (!isObj(data.skipTests)) bad("跳级测验记录不是对象。当前进度没有改变。");
    for (const [id, rec] of Object.entries(data.skipTests)) {
      if (!/^U[1-6]-SKIP$/.test(id)) bad("跳级测验编号无效：" + id + "。当前进度没有改变。");
      if (!isObj(rec)) bad("跳级测验 " + id + " 的记录不是对象。当前进度没有改变。");
      if (!SKIP_STATUSES.includes(String(rec.status))) bad("跳级测验 " + id + " 的状态无效。当前进度没有改变。");
      for (const k of ["drafts", "submittedAnswers", "results", "activeQuestionMap", "carriedOver"]) {
        if (rec[k] !== undefined && !isObj(rec[k])) bad("跳级测验 " + id + " 的 " + k + " 不是对象。当前进度没有改变。");
      }
    }
  }

  const { format: _f, exportedAt: _e, ...rest } = data;
  void _f;
  void _e;
  let state = rest as unknown as ProgressState;
  state.skipTests = (state.skipTests as ProgressState["skipTests"]) || {};
  for (const lp of Object.values(state.levels)) {
    lp.draft ||= {};
  }
  if (needsStage2Unit1Migration(state)) {
    state = migrateStage1Progress(state, nowIso).state;
  } else {
    state.schemaVersion = PROGRESS_SCHEMA_VERSION;
  }
  return state;
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
