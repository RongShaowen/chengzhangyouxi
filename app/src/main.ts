import content from "./content/slice.json";
import { judgeReview } from "./engine/reviewJudge";
import { judgeRewrite } from "./engine/rewriteJudge";
import {
  startRetryVariant,
  startLevelRetry,
  VARIANTS_102,
  VARIANTS_103,
  VARIANTS_104,
  VARIANTS_105,
  VARIANTS_106,
  VARIANTS_112,
  type RetryState,
} from "./engine/retry";
import {
  defaultProgress,
  emptyHintState,
  emptyLevelProgress,
  type HintState,
  type FeedbackBlocks,
  type Metrics,
  type ProgressState,
} from "./types";
import {
  loadProgress,
  saveProgress,
  exportProgress,
  importProgress,
  downloadText,
} from "./engine/store";
import {
  CHAPTER1_UNITS,
  CHAPTER1_LEVEL_ORDER,
  CHAPTER1_BOSS,
  getLevelContent,
  getReviewedSkipQuiz,
} from "./content/registry";
import { chapterView, chapterProgressCount, skipEntryState } from "./engine/chapterUnlock";
import { migrationNoticeText } from "./engine/migration";
import {
  enterSkipTest,
  leaveSkipTest,
  skipStatusLabel,
  passedSkipUnits,
} from "./engine/skipTest";
import {
  renderLevel102View,
  renderLevel104Or105View,
  renderSkipTestView,
  type ViewContext,
} from "./ui/unit1Views";
import {
  canOpenHint,
  markHintOpened,
  unlockAfterSubmit,
  masteryBlockedByHint3,
} from "./engine/hints";
import {
  writingMastery,
  limitationCoversQuestion,
  essayCoversRequirement,
  type LimitationTopic,
  type EssayTopic,
} from "./engine/writing";
import { displayedRubricScore } from "./engine/rubricScore";
import {
  getSql,
  createEventsDb,
  runQuery,
  resultsMatch,
  scalarMatch,
  valuesMatchMultiset,
} from "./engine/sqlJudge";
import { PythonRunner } from "./engine/pythonRunner";
import {
  expectedOrganize,
  organizeMatches,
  countFailMatches,
} from "./engine/pythonJudge";

const app = document.getElementById("app")!;
let state: ProgressState;
const pythonRunner = new PythonRunner("./pyodide/");
let importNotice: { ok: boolean; text: string } | null = null;
let lastMetricFlash: Partial<Record<keyof ProgressState["metrics"], number>> = {};

function masteredMap(): Record<string, boolean> {
  const m: Record<string, boolean> = {};
  for (const id of CHAPTER1_LEVEL_ORDER) m[id] = !!state.levels[id]?.mastered;
  return m;
}

function applyStatuses() {
  const view = chapterView(masteredMap(), passedSkipUnits(state));
  for (const id of CHAPTER1_LEVEL_ORDER) {
    if (!state.levels[id]) state.levels[id] = emptyLevelProgress("locked");
    const st = view.levels[id];
    state.levels[id].status =
      st === "mastered"
        ? "mastered"
        : st === "open" || st === "skip-completed"
          ? "open"
          : "locked";
  }
}

async function persist() {
  applyStatuses();
  await saveProgress(state);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, any> = {},
  ...children: (Node | string | null | false | undefined)[]
) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "className") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === "disabled") (node as HTMLButtonElement).disabled = !!v;
    else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  for (const c of children) {
    if (c === null || c === false || c === undefined) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

function feedbackCard(fb: FeedbackBlocks, ok: boolean) {
  return el(
    "div",
    { className: "feedback " + (ok ? "ok" : "bad") },
    el("h3", { text: ok ? "对在哪" : "错在哪" }),
    el("p", { text: fb.wrong }),
    el("h3", { text: "为什么" }),
    el("p", { text: fb.why }),
    el("h3", { text: "下次怎么做" }),
    el("p", { text: fb.next }),
    fb.reaction
      ? el("p", { className: "muted", text: "人物反应：" + fb.reaction })
      : null,
  );
}

function applyMetrics(delta: Record<string, number> | undefined) {
  lastMetricFlash = {};
  if (!delta) return;
  for (const [k, v] of Object.entries(delta)) {
    const key = k as keyof ProgressState["metrics"];
    if (!(key in state.metrics)) continue;
    let next = (state.metrics as any)[key] + v;
    if (key === "trust" || key === "morale" || key === "techDebt") {
      next = Math.max(0, Math.min(100, next));
    }
    (state.metrics as any)[key] = next;
    lastMetricFlash[key] = v;
  }
}


function diagnosticItemsComplete(): boolean {
  const d = state.diagnosticDraft as Record<string, unknown>;
  const items = (content.diagnostic as any).items as any[];
  return items.every((item) => {
    if (item.type === "writing-scaffold") return String(d[item.id] || "").trim().length > 0;
    if (item.type === "python-mc") return Boolean(d[item.id]);
    if (item.type === "python") {
      const code = String(d[item.id] || "").trim();
      const starter = String(item.starter || "").trim();
      return Boolean(d[item.id + "_status"]) || (code.length > 0 && code !== starter);
    }
    return String(d[item.id] || "").trim().length > 0 || Boolean(d[item.id + "_status"]);
  });
}

function readableRows(values: unknown[][]): string {
  if (!values.length) return "没有返回任何行";
  return values.map((row) => row.map((cell) => String(cell)).join("、")).join("；");
}

function diagnosticSqlFail(item: any, values: unknown[][]): string {
  const got = readableRows(values);
  if (item.id === "D0-S1") {
    return "错在哪：结果和题目要求不一致。得到的 user_id 依次是：" + got + "。为什么：题目只要 event_name 为 ask 的行。没有过滤事件名时，open 的行也会进来。判题用的数据里还有页面样例没有显示的行，所以结果可能比眼前这张表多一行。下次怎么做：只取出 event_name 为 ask 的 user_id，并记得未显示的行也会计入。";
  }
  if (item.id === "D0-S2") {
    return "错在哪：得到的数量是 " + got + "，和“有多少个不同用户触发过 ask”不一致。为什么：同一用户问了不止一次时，按行计数会把这个用户算重复。判题数据里有页面样例没有显示的行，其中同一用户会再次出现。下次怎么做：统计不同的 user_id，不要把重复提问算成多个用户。";
  }
  return "错在哪：查询结果和题目要求不一致。得到：" + got + "。为什么：返回的行或数量没有对上题目。下次怎么做：对照题目要的字段和过滤条件再查一次。";
}

function clampMetric(key: keyof Metrics, value: number): number {
  if (key === "trust" || key === "morale" || key === "techDebt") {
    return Math.max(0, Math.min(100, value));
  }
  return value;
}

/** 按关结算（flow.md 4.2）：每关只保留一笔结算，掌握前按基线替换不叠加，掌握后固定不再改。 */
function settleLevelMetrics(levelId: string, delta: Partial<Metrics>, isMastery: boolean) {
  const lp = state.levels[levelId];
  if (!lp || lp.settledOnMastery) return;
  if (!lp.baselineMetrics) lp.baselineMetrics = { ...state.metrics };
  lastMetricFlash = {};
  const next: Metrics = { ...lp.baselineMetrics };
  for (const [k, v] of Object.entries(delta || {})) {
    const key = k as keyof Metrics;
    if (typeof v !== "number" || !(key in next)) continue;
    next[key] = clampMetric(key, next[key] + v);
    lastMetricFlash[key] = v;
  }
  state.metrics = next;
  if (isMastery) lp.settledOnMastery = true;
}

/** 单元 1 跳级通过汇总结算（flow.md 5.8）：补足到 unit1StartMetrics 信任 +8、士气 +2，不扣现金。 */
function settleUnit1SkipMetrics() {
  const rec = state.skipTests?.["U1-SKIP"];
  if (!rec || rec.status !== "passed" || rec.metricsSettled) return;
  const start = state.unit1StartMetrics || (content.metrics as Metrics);
  const targetTrust = clampMetric("trust", start.trust + 8);
  const targetMorale = clampMetric("morale", start.morale + 2);
  lastMetricFlash = {};
  if (state.metrics.trust < targetTrust) {
    lastMetricFlash.trust = targetTrust - state.metrics.trust;
    state.metrics.trust = targetTrust;
  }
  if (state.metrics.morale < targetMorale) {
    lastMetricFlash.morale = targetMorale - state.metrics.morale;
    state.metrics.morale = targetMorale;
  }
  rec.metricsSettled = true;
}

function markMastered(levelId: string, usedHint3: boolean) {
  const lp = state.levels[levelId];
  if (masteryBlockedByHint3(usedHint3)) {
    lp.usedHint3OnMasteryAttempt = true;
    const kept = lp.mastered;
    if (!kept) lp.mastered = false;
    return {
      mastered: kept,
      attemptMastered: false,
      note: kept
        ? "这一次用了提示 3，这一次不算掌握。之前已经掌握的记录保留。"
        : "这一次用了提示 3，不算掌握。请在同类变体上、不用提示 3 再完成一次。",
    };
  }
  lp.mastered = true;
  lp.status = "mastered";
  lp.usedHint3OnMasteryAttempt = false;
  if (!lp.masteredAt) lp.masteredAt = new Date().toISOString();
  applyStatuses();
  return { mastered: true, attemptMastered: true, note: "已记为掌握。" };
}

function hintPanelFor(
  hs: HintState,
  hints: string[],
  setHints: (next: HintState) => void,
) {
  const box = el(
    "div",
    { className: "stack card" },
    el("h2", { text: "提示" }),
    el("p", {
      className: "muted",
      text: "第一次提交之前不能打开提示。下一级要在再尝试一次之后才出现。用了提示 3 才完成的这一次，不算掌握。",
    }),
  );
  for (let i = 1; i <= 3; i++) {
    const level = i as 1 | 2 | 3;
    const open = canOpenHint(hs, level);
    box.append(
      el("button", {
        className: "btn secondary",
        disabled: !open,
        text: open ? "打开提示 " + level : "提示 " + level + "（尚未解锁）",
        onClick: async () => {
          const res = markHintOpened(hs, level);
          if ("error" in res) {
            alert(res.error);
            return;
          }
          setHints(res);
          await persist();
          render();
        },
      }),
    );
    if (hs.highestViewed >= level) {
      box.append(el("div", { className: "hint-box", text: hints[level - 1] }));
    }
  }
  return box;
}

function hintPanel(levelId: string, hints: string[]) {
  const lp = state.levels[levelId];
  return hintPanelFor(lp.hints, hints, (next) => {
    lp.hints = next;
  });
}

function metricBar() {
  const labels: Record<string, string> = {
    users: "用户(律所)",
    revenue: "收入(万/月)",
    trust: "信任",
    morale: "士气",
    techDebt: "技术债",
    cash: "现金(万)",
  };
  const wrap = el("div", {
    className: "metrics",
    role: "status",
    "aria-live": "polite",
  });
  for (const key of Object.keys(labels)) {
    const k = key as keyof ProgressState["metrics"];
    const flash = lastMetricFlash[k];
    const value = el("strong", { text: String(state.metrics[k]) });
    if (flash && flash > 0) value.className = "delta-up";
    if (flash && flash < 0) value.className = "delta-down";
    const title = flash
      ? labels[key] + " 变化 " + (flash > 0 ? "+" : "") + flash
      : labels[key];
    wrap.append(
      el(
        "span",
        { className: "metric", title },
        document.createTextNode(labels[key] + " "),
        value,
      ),
    );
  }
  return wrap;
}

const TYPE_LABEL: Record<string, string> = { decision: "决策", sql: "SQL", python: "Python", writing: "写作", rubric: "量表" };

/**
 * 第 1 章单元总览（阶段 2 底座）。只展示，不改变阶段 1 的导航与解锁。
 * 跳级测验：题库未评审交付时只显示“尚未开放”，不放假题。
 */
function viewCtx(): ViewContext {
  return {
    state,
    el,
    feedbackCard,
    hintPanel,
    activeRetryVariant,
    retryNotice,
    startPendingRetry,
    markMastered,
    settleLevelMetrics,
    settleUnit1SkipMetrics,
    persist,
    render,
  };
}

function chapterPanel() {
  const mMap = masteredMap();
  const skipUnits = passedSkipUnits(state);
  const view = chapterView(mMap, skipUnits);
  const prog = chapterProgressCount(mMap, skipUnits);
  const box = el(
    "details",
    { className: "notice chapter-overview", id: "chapter-overview" },
    el("summary", {}, el("strong", { text: "第 1 章 · 6 个单元总览（" + prog.completed + " / " + prog.total + " 关）" })),
    el("p", {
      className: "muted",
      text: "按单元逐关开放。尚未交付的单元标为「尚未交付 · 下一单元」，绝不显示为已完成。",
    }),
  );
  for (const u of CHAPTER1_UNITS) {
    const us = view.units[u.id];
    const deliveryText = us.status === "not-delivered" ? "尚未交付 · 下一单元" : "已开放";
    const unitLabel =
      us.status === "completed"
        ? us.completedBy === "skip" ? "已完成（跳级测验通过）" : "已完成（6 关全部掌握）"
        : us.status === "open"
          ? "进行中：已掌握 " + u.levels.filter((l) => mMap[l.id]).length + " / 6"
          : us.status === "locked" ? "未打开：先完成单元 " + (u.unit - 1) : "尚未交付 · 下一单元";
    const ul = el("ul", { className: "muted chapter-levels" });
    for (const l of u.levels) {
      const st = view.levels[l.id];
      const label =
        st === "mastered"
          ? us.status === "not-delivered" ? "已掌握（阶段 1 切片保留），单元 " + u.unit + " 交付后继续有效" : "已掌握"
          : st === "skip-completed" ? "跳级通过（视同完成）"
            : st === "not-delivered" ? "尚未交付"
              : st === "open" ? "可进入" : "未打开：先掌握上一关";
      ul.append(el("li", { "data-level": l.id, text: l.id + " " + l.title + "（" + (TYPE_LABEL[l.type] || l.type) + "）· " + label }));
    }
    const quiz = getReviewedSkipQuiz(u.skipTestId);
    const entry = skipEntryState(u, view, !!quiz);
    const rec = state.skipTests?.[u.skipTestId];
    const skipLine = el("p", { className: "muted skip-entry", "data-skip": u.skipTestId });
    if (entry === "not-open") {
      skipLine.textContent = u.skipTestId + " 单元跳级测验 · 尚未开放";
    } else if (entry === "completed") {
      skipLine.textContent = u.skipTestId + " 单元跳级测验 · " + (rec?.status === "passed" ? "已通过 · 查看成绩" : "本单元已完成");
      if (rec?.status === "passed") {
        skipLine.append(
          " ",
          el("button", {
            className: "btn secondary",
            text: "查看成绩",
            onClick: async () => {
              state.currentScreen = u.skipTestId;
              await persist();
              render();
            },
          }),
        );
      }
    } else {
      skipLine.textContent = u.skipTestId + " 单元跳级测验 · " + (entry === "locked" ? "暂不可进入" : skipStatusLabel(rec));
      if (entry === "available") {
        const btnText =
          rec?.status === "failed"
            ? "再试跳级测验（换一套新题）"
            : rec && rec.status !== "not_started"
              ? "继续跳级测验"
              : "跳级测验";
        skipLine.append(
          " ",
          el("button", {
            className: "btn secondary",
            text: btnText,
            onClick: async () => {
              enterSkipTest(state, quiz!);
              state.currentScreen = u.skipTestId;
              await persist();
              render();
            },
          }),
        );
      }
    }
    box.append(
      el("div", { className: "chapter-unit", "data-unit": u.id },
        el("strong", { text: "单元 " + u.unit + " " + u.title + " · " + deliveryText }),
        us.status !== "not-delivered" ? el("p", { className: "muted", text: unitLabel }) : null,
        ul,
        skipLine,
      ),
    );
  }
  box.append(el("p", { className: "muted", "data-boss": CHAPTER1_BOSS.id, text: CHAPTER1_BOSS.id + " Boss 关 · 预留（单元 6 完成后进入）" }));
  box.append(el("p", { className: "muted", text: "后测未开放：Boss 1 还没有达到 80%。通过 Boss 1 后开放后测。" }));
  return box;
}

function renderSkipTest(skipId: string): HTMLElement {
  return renderSkipTestView(viewCtx(), skipId);
}

/** 从跳级测验界面切到别的界面时，进行中的跳级测验记为“已离开”，草稿保留。 */
function markSkipLeftIfLeaving(nextScreen: string) {
  const cur = state.currentScreen;
  if (!/^U[1-6]-SKIP$/.test(cur) || cur === nextScreen) return;
  const quiz = getReviewedSkipQuiz(cur);
  if (quiz) leaveSkipTest(state, quiz);
}

function nav() {
  const mMap = masteredMap();
  const skipUnits = passedSkipUnits(state);
  const view = chapterView(mMap, skipUnits);
  const prog = chapterProgressCount(mMap, skipUnits);
  const u1Rec = state.skipTests?.["U1-SKIP"];
  const u1Done = view.units["U1"]?.status === "completed";

  const list = el("ul", { className: "list" });
  const items: { id: string; title: string; kind: string }[] = [
    { id: "1-01", title: "律所要个导出按钮", kind: "决策" },
    { id: "D0", title: "诊断测验", kind: "诊断" },
    { id: "1-02", title: "五个追问挖场景", kind: "决策" },
    { id: "1-03", title: "查谁在用导出", kind: "SQL" },
    { id: "1-04", title: "筛出抱怨的律所", kind: "SQL" },
    { id: "1-05", title: "排序找重度用户", kind: "SQL" },
    { id: "1-06", title: "一页需求说明", kind: "写作" },
    { id: "U1-SKIP", title: "单元 1 跳级测验", kind: "跳级" },
    { id: "review", title: "复习回合", kind: "复习" },
  ];
  for (const it of items) {
    let status = "";
    let disabled = false;
    if (it.id === "D0") {
      status = diagnosticItemsComplete()
        ? "已完成"
        : state.diagnosticDone
          ? "已离开"
          : state.firstDecisionDone
            ? "可进入"
            : "需先做开局调查";
      disabled = !state.firstDecisionDone;
    } else if (it.id === "review") {
      status = state.reviewDone
        ? "已完成"
        : state.levels["1-01"].mastered
          ? "可进入"
          : "需先掌握 1-01";
      disabled = !state.levels["1-01"].mastered;
    } else if (it.id === "U1-SKIP") {
      status = u1Rec?.status === "passed"
        ? "已通过"
        : u1Done
          ? "本单元已完成"
          : skipStatusLabel(u1Rec);
      disabled = u1Done && u1Rec?.status !== "passed";
    } else {
      const lp = state.levels[it.id] || emptyLevelProgress("locked");
      const vSt = view.levels[it.id];
      status = lp.mastered
        ? "已掌握"
        : vSt === "skip-completed"
          ? "跳级通过"
          : lp.usedHint3OnMasteryAttempt
            ? "借助提示 3 完成"
            : vSt === "open"
              ? "可进入"
              : "未解锁";
      disabled = vSt === "locked" || vSt === "not-delivered";
    }
    const badgeClass =
      status.includes("掌握") || status.includes("已完成")
        ? "mastered"
        : disabled
          ? "locked"
          : "open";
    list.append(
      el(
        "li",
        {},
        el(
          "button",
          {
            disabled,
            "aria-current": state.currentScreen === it.id ? "true" : "false",
            onClick: async () => {
              markSkipLeftIfLeaving(it.id);
              state.currentScreen = it.id;
              await persist();
              render();
            },
          },
          it.id + " " + it.title + " ",
          el("span", {
            className: "badge " + badgeClass,
            text: it.kind + " · " + status,
          }),
        ),
      ),
    );
  }

  const skipped = chapterPanel();

  const showMigrationNotice =
    state.migration?.stage2Unit1Done === true && state.migration.noticeDismissed === false;
  const migrationBanner = showMigrationNotice
    ? el(
        "div",
        { className: "notice stack", id: "migration-notice", role: "status" },
        el("p", { text: migrationNoticeText(state) }),
        el("button", {
          className: "btn secondary",
          id: "dismiss-migration-btn",
          text: "我知道了",
          onClick: async () => {
            if (state.migration) state.migration.noticeDismissed = true;
            await persist();
            render();
          },
        }),
      )
    : null;

  return el(
    "aside",
    { className: "card nav" },
    el("h2", { text: content.meta.company + " · " + content.meta.product }),
    el("p", { className: "muted", text: content.meta.business }),
    el("p", { className: "muted", id: "chapter-progress", text: "第 1 章 " + prog.completed + " / " + prog.total + " 关" }),
    migrationBanner,
    list,
    skipped,
    importNotice ? el("p", { className: "status-text", id: "import-notice", "data-tone": importNotice.ok ? "ok" : "warn", role: "status", text: importNotice.text }) : null,
    el(
      "div",
      { className: "row" },
      el("button", {
        className: "btn secondary",
        text: "导出进度",
        onClick: () =>
          downloadText("qinglan-progress.json", exportProgress(state)),
      }),
      el("button", {
        className: "btn secondary",
        text: "导入进度",
        onClick: () => document.getElementById("import-file")?.click(),
      }),
    ),
    el("input", {
      id: "import-file",
      type: "file",
      accept: "application/json,.json",
      class: "sr-only",
      onChange: async (ev: Event) => {
        const file = (ev.target as HTMLInputElement).files?.[0];
        if (!file) return;
        const input = ev.target as HTMLInputElement;
        try {
          const text = await file.text();
          const next = importProgress(text);
          state = next;
          importNotice = { ok: true, text: "进度已导入。" };
          await persist();
        } catch (e) {
          // 导入失败：保持当前进度不变
          importNotice = { ok: false, text: "导入失败：" + (e instanceof Error ? e.message : String(e)) };
        }
        input.value = "";
        render();
      },
    }),
  );
}

type RetryDraft = { retry?: RetryState };

function renderRetry101(level: any): HTMLElement {
  const lp = state.levels["1-01"];
  const draft = lp.draft as RetryDraft;
  const review = content.review as any;
  if (!draft.retry || !draft.retry.current) {
    draft.retry = startRetryVariant(draft.retry);
  }
  const retry = draft.retry!;
  const variant = review.variants.find((v: any) => v.id === retry.current) || review.variants[0];
  const root = el("section", { className: "stack" });

  root.append(
    el("div", { className: "card stack" },
      el("h1", { text: "1-01 重试 · 变体：" + variant.title }),
      el("p", { className: "notice", text: (lp.mastered ? "1-01 已掌握。" : "1-01 还没有掌握。") + "按规则，重试从 1-01 的变体里抽，不再做正题。变体和正题用同一条掌握线：写出谁、在什么情况下、要完成什么、怎样算完成，并且完成标准可检查，还要对上这道变体。用了提示 3 才完成的这一次，仍不算掌握。" }),
      el("p", { text: variant.prompt }),
      lp.usedHint3OnMasteryAttempt
        ? el("p", { className: "status-text", "data-tone": "warn", text: "之前有一次用了提示 3，那一次不算掌握。" })
        : null,
    ),
  );

  const fields = el("div", { className: "stack" });
  for (const f of variant.fields) {
    const ta = el("textarea", { id: "r-" + f.id, rows: "2" }) as HTMLTextAreaElement;
    ta.value = String(retry.fields[f.id] || "");
    ta.addEventListener("input", () => {
      retry.fields[f.id] = ta.value;
      lp.draft = draft as any;
      persist();
    });
    fields.append(el("label", {}, f.label, ta));
  }

  const fb = (lp.draft as any).retryFeedback as FeedbackBlocks | undefined;
  const note = String((lp.draft as any).retryNote || "");

  const submit = el("button", {
    className: "btn",
    text: "提交变体重试",
    onClick: async () => {
      retry.hints = unlockAfterSubmit(retry.hints);
      const judged = judgeRewrite(variant.id, {
        who: String(retry.fields.who || ""),
        situation: String(retry.fields.situation || ""),
        goal: String(retry.fields.goal || ""),
        done: String(retry.fields.done || ""),
      });
      const d = lp.draft as any;
      if (!judged.ok) {
        d.retryFeedback = {
          wrong: judged.reason,
          why: "变体和正题用同一条掌握线：要写出谁、场景、要完成什么、怎样算完成，完成标准可检查，并对上这道变体。",
          next: "对照这道变体的原话，把四项分别写成完整的一句。",
        };
        d.retryOk = false;
        d.retryNote = "";
      } else if (retry.hints.usedHint3) {
        lp.usedHint3OnMasteryAttempt = true;
        d.retryFeedback = {
          wrong: "改写达到了要求，但这一次用了提示 3，不算掌握。",
          why: "用了第 3 级提示才完成的这一次，不算掌握。",
          next: "下一道变体不再带着这次的提示 3 记录。在不用提示 3 的情况下达到要求，才记为掌握。",
        };
        d.retryOk = false;
        d.retryNote = "这一次用了提示 3，不算掌握。";
        draft.retry = startRetryVariant(retry);
      } else {
        lp.mastered = true;
        lp.status = "mastered";
        lp.usedHint3OnMasteryAttempt = false;
        retry.active = false;
        applyStatuses();
        d.retryFeedback = {
          wrong: "变体改写写出了谁、场景、要完成什么、怎样算完成，完成标准可检查，并对上了这道变体。",
          why: "这一次没有用提示 3，达到了 1-01 的掌握要求。",
          next: "1-03 已打开。复习回合也可以进入。",
        };
        d.retryOk = true;
        d.retryNote = "已记为掌握。";
      }
      await persist();
      render();
    },
  });

  root.append(
    el("div", { className: "card stack" },
      fields,
      lp.mastered ? null : submit,
      fb ? feedbackCard(fb, !!(lp.draft as any).retryOk) : null,
      note ? el("p", { className: "status-text", "data-tone": lp.mastered ? "ok" : "warn", text: note }) : null,
    ),
    hintPanelFor(retry.hints, review.hints, (next: HintState) => {
      retry.hints = next;
      lp.draft = draft as any;
    }),
  );
  return root;
}

function renderLevel101() {
  const level = (content.levels as any)["1-01"];
  const lp = state.levels["1-01"];
  const draft = lp.draft as any;
  const root = el("section", { className: "stack" });
  root.append(
    el("div", { className: "card stack" },
      el("h1", { text: "1-01 " + level.title }),
      el("p", { text: level.opening.message }),
      el("ul", {}, ...level.opening.materialsBrief.map((t: string) => el("li", { text: t }))),
    ),
  );

  // Step 1: first decision
  if (!state.firstDecisionDone) {
    const choices = el("div", { className: "stack" });
    for (const c of level.firstDecision.choices) {
      choices.append(
        el("button", {
          className: "choice",
          "aria-pressed": draft.investigate === c.id ? "true" : "false",
          text: c.label + " — " + c.blurb,
          onClick: async () => {
            draft.investigate = c.id;
            draft.investigateMaterial = c.material;
            draft.investigateBias = c.bias;
            state.firstDecisionDone = true;
            state.firstDecisionChoice = c.id;
            lp.draft = draft;
            state.currentScreen = "D0";
            await persist();
            render();
          },
        }),
      );
    }
    root.append(
      el("div", { className: "card stack" },
        el("h2", { text: level.firstDecision.prompt }),
        el("p", { className: "muted", text: "打开后直接做这个调查决定。三个动作看到的材料不同，后果不同。" }),
        choices,
      ),
    );
    return root;
  }

  // Retry on a variant when the main question was submitted and not mastered.
  // After mastering on a variant, keep showing that variant result instead of the old main-question feedback.
  if (draft.retry && (draft.retry.active || (lp.mastered && draft.retryOk))) {
    return renderRetry101(level);
  }

  root.append(
    el("div", { className: "card stack" },
      el("h2", { text: "你先做的调查" }),
      el("p", { text: String(draft.investigateMaterial || "") }),
      el("p", { className: "muted", text: "带进改写时的偏差：" + String(draft.investigateBias || "") }),
      diagnosticItemsComplete()
        ? el("p", { className: "status-text", "data-tone": "ok", text: "诊断测验已完成。" })
        : state.diagnosticDone
          ? el("p", { className: "status-text", "data-tone": "warn", text: "诊断测验已离开，进度已保存。题目还没有做完。" })
          : el("button", {
            className: "btn secondary",
            text: "去完成诊断测验（单独成段）",
            onClick: async () => {
              state.currentScreen = "D0";
              await persist();
              render();
            },
          }),
    ),
  );

  // Handling choice
  const handleBox = el("div", { className: "stack" });
  for (const c of level.handling.choices) {
    handleBox.append(
      el("button", {
        className: "choice",
        "aria-pressed": draft.handling === c.id ? "true" : "false",
        text: c.label,
        onClick: () => {
          draft.handling = c.id;
          lp.draft = draft;
          persist().then(render);
        },
      }),
    );
  }
  root.append(el("div", { className: "card stack" }, el("h2", { text: level.handling.prompt }), handleBox));

  // Rewrite fields
  const fields = el("div", { className: "stack" });
  for (const f of level.rewrite.fields) {
    const input = el("textarea", {
      id: "f-" + f.id,
      rows: "2",
      placeholder: f.placeholder || "",
      text: "",
    }) as HTMLTextAreaElement;
    input.value = String(draft[f.id] || "");
    input.addEventListener("input", () => {
      draft[f.id] = input.value;
      lp.draft = draft;
      persist();
    });
    fields.append(el("label", {}, f.label, input));
  }

  const submit = el("button", {
    className: "btn",
    text: "提交改写与处理选择",
    onClick: async () => {
      lp.hints = unlockAfterSubmit(lp.hints);
      const handling = level.handling.choices.find((c: any) => c.id === draft.handling);
      if (!handling) {
        alert("请先选择如何处理这条诉求。");
        await persist();
        render();
        return;
      }
      const judged = judgeRewrite("main", {
        who: String(draft.who || ""),
        situation: String(draft.situation || ""),
        goal: String(draft.goal || ""),
        done: String(draft.done || ""),
      });
      const rewriteOk = handling.correct && judged.ok;

      applyMetrics(handling.metrics);
      let fb: FeedbackBlocks = { ...handling.feedback, reaction: handling.reaction, metricsDelta: handling.metrics };
      let ok = !!handling.correct;
      if (handling.correct && !rewriteOk) {
        ok = false;
        fb = {
          wrong: "处理方向对了，但改写没有达到要求：" + judged.reason,
          why: "1.A.1 要求写清谁、场景、要完成什么、怎样算完成，且完成标准可检查。",
          next: "对照原话，把四项分别写成完整的一句，完成标准写成别人能检查的一句。",
          reaction: handling.reaction,
        };
      }
      let masteryNote = "";
      let goRetry = !ok;
      if (ok) {
        const m = markMastered("1-01", lp.hints.usedHint3);
        masteryNote = m.note;
        ok = m.mastered;
        if (!m.mastered) {
          goRetry = true;
          fb = {
            wrong: fb.wrong,
            why: fb.why + " " + m.note,
            next: "接下来的重试会换成 1-01 的一道变体。在变体上不用提示 3 并达到要求，才记为掌握。",
            reaction: fb.reaction,
          };
        }
      }
      draft.lastOk = ok;
      draft.masteryNote = masteryNote;
      draft.mainSubmitted = true;
      if (goRetry && !lp.mastered) {
        draft.pendingRetry = true;
      }
      lp.lastFeedback = fb;
      lp.draft = draft;
      await persist();
      render();
    },
  });

  const retryBtn =
    !lp.mastered && draft.pendingRetry
      ? el("button", {
          className: "btn",
          text: "开始变体重试",
          onClick: async () => {
            draft.retry = startRetryVariant(draft.retry);
            draft.pendingRetry = false;
            draft.retryFeedback = undefined;
            draft.retryNote = "";
            lp.draft = draft;
            await persist();
            render();
          },
        })
      : null;

  root.append(
    el("div", { className: "card stack" },
      el("h2", { text: "改写成可验收需求" }),
      el("p", { text: level.rewrite.prompt }),
      fields,
      lp.mastered ? null : submit,
      lp.lastFeedback ? feedbackCard(lp.lastFeedback, !!draft.lastOk) : null,
      draft.masteryNote ? el("p", { className: "status-text", "data-tone": lp.mastered ? "ok" : "warn", text: String(draft.masteryNote) }) : null,
      retryBtn,
      retryBtn ? el("p", { className: "muted", text: "重试从 1-01 的变体里抽：「一键整理案件材料」或「手机上看历史回复」。" }) : null,
    ),
    hintPanel("1-01", level.hints),
  );
  return root;
}

async function judgeSql(
  columns: string[],
  rows: unknown[][],
  sql: string,
): Promise<{ ok: true; result: { columns: string[]; values: unknown[][] } } | { ok: false; error: string }> {
  const SQL = await getSql();
  const db = createEventsDb(SQL, columns, rows);
  return runQuery(db, sql);
}

function renderDiagnostic() {
  if (!state.firstDecisionDone) {
    return el("div", { className: "card" }, el("p", { text: "请先完成 1-01 的开局调查决定。" }));
  }
  const d = content.diagnostic as any;
  const draft = state.diagnosticDraft as any;
  const root = el("section", { className: "stack" });
  root.append(
    el("div", { className: "card stack" },
      el("h1", { text: d.title }),
      el("p", { text: d.note }),
      el("p", { className: "muted", text: "诊断单独成段，不挡住 1-01→1-03→1-06→1-12 的解锁。" }),
    ),
  );

  const schema = d.sqlSchema;
  const colNames = schema.columns.map((c: any) => c.name);
  const visibleInfo = el("div", { className: "card stack" },
    el("h2", { text: "表 events（可见样例）" }),
    el("p", { className: "muted", text: schema.columns.map((c: any) => c.name + "：" + c.plain).join(" ") }),
  );
  const tw = el("div", { className: "table-wrap" });
  const table = el("table", {});
  table.append(el("thead", {}, el("tr", {}, ...colNames.map((c: string) => el("th", { text: c })))));
  const tb = el("tbody", {});
  for (const row of schema.visibleRows) {
    tb.append(el("tr", {}, ...row.map((v: any) => el("td", { text: String(v) }))));
  }
  table.append(tb);
  tw.append(table);
  visibleInfo.append(tw);
  root.append(visibleInfo);

  const allRows = [...schema.visibleRows, ...schema.hiddenRows];

  for (const item of d.items) {
    const box = el("div", { className: "card stack" }, el("h2", { text: item.id }), el("p", { text: item.prompt }));
    if (item.type === "sql") {
      const ta = el("textarea", { className: "code", id: "d-" + item.id }) as HTMLTextAreaElement;
      ta.value = String(draft[item.id] || "");
      ta.addEventListener("input", () => { draft[item.id] = ta.value; state.diagnosticDraft = draft; persist(); });
      const status = el("p", { className: "status-text", id: "ds-" + item.id, text: String(draft[item.id + "_status"] || "") });
      box.append(ta, el("button", {
        className: "btn",
        text: "运行并判定",
        onClick: async () => {
          const res = await judgeSql(colNames, allRows, ta.value);
          let msg = "";
          let tone = "bad";
          if (!res.ok) {
            msg = "语句没有运行起来：" + res.error;
          } else if (item.expectedScalar != null) {
            const pass = scalarMatch(res.result, item.expectedScalar);
            msg = pass ? "通过。结果 = " + item.expectedScalar : diagnosticSqlFail(item, res.result.values);
            tone = pass ? "ok" : "bad";
            draft[item.id + "_pass"] = pass;
          } else if (item.expectedValues) {
            const pass = valuesMatchMultiset(res.result, item.expectedValues);
            msg = pass ? "通过。" : diagnosticSqlFail(item, res.result.values);
            tone = pass ? "ok" : "bad";
            draft[item.id + "_pass"] = pass;
          }
          draft[item.id + "_status"] = msg;
          state.diagnosticDraft = draft;
          status.textContent = msg;
          status.setAttribute("data-tone", tone);
          await persist();
        },
      }), status);
    } else if (item.type === "python-mc") {
      box.append(el("pre", { text: item.code }));
      for (const ch of item.choices) {
        box.append(el("button", {
          className: "choice",
          "aria-pressed": draft[item.id] === ch ? "true" : "false",
          text: ch,
          onClick: async () => {
            draft[item.id] = ch;
            draft[item.id + "_pass"] = ch === item.answer;
            draft[item.id + "_status"] = ch === item.answer ? "通过" : "未通过";
            state.diagnosticDraft = draft;
            await persist();
            render();
          },
        }));
      }
      box.append(el("p", { className: "status-text", "data-tone": draft[item.id + "_pass"] ? "ok" : "warn", text: String(draft[item.id + "_status"] || "") }));
    } else if (item.type === "python") {
      const ta = el("textarea", { className: "code" }) as HTMLTextAreaElement;
      ta.value = String(draft[item.id] || item.starter);
      ta.addEventListener("input", () => { draft[item.id] = ta.value; state.diagnosticDraft = draft; persist(); });
      const status = el("p", { className: "status-text" });
      status.textContent = String(draft[item.id + "_status"] || "");
      box.append(ta, el("button", {
        className: "btn",
        text: "运行并判定",
        onClick: async () => {
          status.textContent = "正在准备…";
          const run = await pythonRunner.run(ta.value, "result", (s) => { status.textContent = s; });
          if (!run.ok) {
            status.textContent = run.error;
            status.setAttribute("data-tone", "bad");
            draft[item.id + "_pass"] = false;
          } else {
            const pass = countFailMatches(run.result, item.expected);
            status.textContent = pass
              ? "通过。结果 = " + String(run.result)
              : "错在哪：返回的失败次数是 " + String(run.result) + "，题目要的是 2。为什么：起始代码直接返回 0，没有数列表里的 fail。None 是缺失值，不计为失败。下次怎么做：逐项检查，遇到 fail 就加一，遇到 None 就跳过。";
            status.setAttribute("data-tone", pass ? "ok" : "bad");
            draft[item.id + "_pass"] = pass;
          }
          draft[item.id + "_status"] = status.textContent;
          state.diagnosticDraft = draft;
          await persist();
        },
      }), status);
    } else if (item.type === "writing-scaffold") {
      const ta = el("textarea", { className: "essay" }) as HTMLTextAreaElement;
      ta.value = String(draft[item.id] || "");
      ta.addEventListener("input", () => { draft[item.id] = ta.value; state.diagnosticDraft = draft; persist(); });
      box.append(el("p", { className: "muted", text: "不评分排名，只影响写作支架。" }), ta);
    }
    root.append(box);
  }

  root.append(el("div", { className: "card row" },
    el("button", {
      className: "btn",
      text: "完成本段诊断，回到 1-01",
      onClick: async () => {
        state.diagnosticDone = true;
        state.currentScreen = "1-01";
        await persist();
        render();
      },
    }),
  ));
  return root;
}


function variantIdsFor(levelId: string): readonly string[] {
  if (levelId === "1-02") return VARIANTS_102;
  if (levelId === "1-03") return VARIANTS_103;
  if (levelId === "1-04") return VARIANTS_104;
  if (levelId === "1-05") return VARIANTS_105;
  if (levelId === "1-06") return VARIANTS_106;
  if (levelId === "1-12") return VARIANTS_112;
  return [];
}

function activeRetryVariant(levelId: string): any | null {
  const lp = state.levels[levelId];
  const draft = lp.draft as any;
  const level = getLevelContent<any>(levelId) || (content.levels as any)[levelId];
  if (!draft.retry?.current || !level.retryVariants) return null;
  // R-3：变体重试通过后 retry.active 置为 false，但输入框仍是该变体的作答。
  // 已掌握且这次是在变体重试上通过时，继续展示通过的那道变体，避免正题题面配变体答案。
  const masteredOnVariant =
    !!lp.mastered &&
    !draft.retry.active &&
    (draft.masteredOnRetry === true || (draft.masteredOnRetry === undefined && draft.lastOk === true));
  if (!draft.retry.active && !masteredOnVariant) return null;
  return level.retryVariants.find((v: any) => v.id === draft.retry.current) || null;
}

function retryNotice(levelId: string, variantTitle: string, mastered: boolean): HTMLElement {
  return el("p", {
    className: "notice",
    text:
      (mastered
        ? levelId + " 已掌握：这一关是在变体重试「" + variantTitle + "」上通过的。下面的题面和输入框都是这道变体的内容。"
        : levelId + " 还没有掌握。") +
      "按规则，重试从 " +
      levelId +
      " 的变体里抽，不再做正题。当前变体：「" +
      variantTitle +
      "」。变体和正题用同一条掌握线。用了提示 3 才完成的这一次，仍不算掌握。",
  });
}

function startPendingRetry(levelId: string): HTMLElement | null {
  const lp = state.levels[levelId];
  const draft = lp.draft as any;
  if (lp.mastered || !draft.pendingRetry) return null;
  const levelObj = getLevelContent<any>(levelId) || (content.levels as any)[levelId];
  const variants = (levelObj?.retryVariants || []) as { title: string }[];
  const titles = variants.map((v) => "「" + v.title + "」").join("或");
  return el(
    "div",
    { className: "stack" },
    el("button", {
      className: "btn",
      text: "开始变体重试",
      onClick: async () => {
        draft.retry = startLevelRetry(variantIdsFor(levelId), draft.retry);
        draft.pendingRetry = false;
        draft.sql = "";
        draft.limitation = "";
        draft.essay = "";
        draft.code = undefined;
        draft.selections = {};
        draft.lastStepResults = undefined;
        draft.lastPreview = undefined;
        for (const key of Object.keys(draft)) {
          if (key.startsWith("lim_") || key.startsWith("s_") || key.startsWith("e_")) delete draft[key];
        }
        draft.retryFeedback = undefined;
        draft.retryNote = "";
        draft.masteryNote = "";
        lp.lastFeedback = undefined;
        // 变体重试的提示重新开始，不带上正题的提示 3。
        lp.hints = emptyHintState();
        lp.draft = draft;
        await persist();
        render();
      },
    }),
    el("p", {
      className: "muted",
      text: "重试从 " + levelId + " 的变体里抽：" + (titles || "变体") + "。",
    }),
  );
}

function renderLevel103() {
  const base = (content.levels as any)["1-03"];
  const lp = state.levels["1-03"];
  if (lp.status === "locked") {
    return el("div", { className: "card", text: "请先掌握 1-01。" });
  }
  const draft = lp.draft as any;
  const variant = activeRetryVariant("1-03");
  const level = variant || base;
  const isRetry = !!variant;
  // 变体重试用变体自己的提示状态；正题用 lp.hints。
  if (isRetry && draft.retry) {
    // keep retry.hints as the live hint state for this attempt
  }
  const colNames = level.schema.columns.map((c: any) => c.name);
  const root = el("section", { className: "stack" });

  const tableCard = el(
    "div",
    { className: "card stack" },
    el("h1", {
      text: isRetry
        ? (lp.mastered ? "1-03 已掌握 · 通过变体：" : "1-03 重试 · 变体：") + variant.title
        : "1-03 " + level.title,
    }),
    isRetry ? retryNotice("1-03", variant.title, lp.mastered) : null,
    lp.usedHint3OnMasteryAttempt
      ? el("p", {
          className: "status-text",
          "data-tone": "warn",
          text: "之前有一次用了提示 3，那一次不算掌握。",
        })
      : null,
    el("p", { text: level.prompt }),
    el("p", {
      className: "muted",
      text: level.schema.columns.map((c: any) => c.name + "：" + c.plain).join(" "),
    }),
  );
  const tw = el("div", { className: "table-wrap events-table" });
  const table = el("table", {});
  table.append(el("thead", {}, el("tr", {}, ...colNames.map((c: string) => el("th", { text: c })))));
  const tb = el("tbody", {});
  for (const row of level.schema.rows) tb.append(el("tr", {}, ...row.map((v: any) => el("td", { text: String(v) }))));
  table.append(tb);
  tw.append(table);
  tableCard.append(
    el("p", {
      className: "muted table-scroll-hint",
      text: "日期列在右侧。如果没有一次看全，可以左右滑动这张表，看到完整日期。",
    }),
  );
  tableCard.append(tw);
  root.append(tableCard);

  const sqlTa = el("textarea", { className: "code" }) as HTMLTextAreaElement;
  sqlTa.value = String(draft.sql || "");
  sqlTa.addEventListener("input", () => {
    draft.sql = sqlTa.value;
    lp.draft = draft;
    persist();
  });

  const limTa = el("textarea", {}) as HTMLTextAreaElement;
  limTa.value = String(draft.limitation || "");
  limTa.addEventListener("input", () => {
    draft.limitation = limTa.value;
    lp.draft = draft;
    persist();
  });

  const rubricBox = el("div", { className: "stack" });
  for (const r of level.limitation.rubric) {
    if (
      draft["lim_" + r.id + "_score"] === undefined ||
      draft["lim_" + r.id + "_score"] === null ||
      draft["lim_" + r.id + "_score"] === ""
    ) {
      draft["lim_" + r.id + "_score"] = 4;
    }
    const score = el("input", {
      type: "number",
      min: "1",
      max: "5",
      value: String(draft["lim_" + r.id + "_score"]),
    }) as HTMLInputElement;
    const ev = el("textarea", { rows: "2", placeholder: r.hint }) as HTMLTextAreaElement;
    ev.value = String(draft["lim_" + r.id + "_ev"] || "");
    score.addEventListener("input", () => {
      draft["lim_" + r.id + "_score"] = Number(score.value);
      lp.draft = draft;
      persist();
    });
    ev.addEventListener("input", () => {
      draft["lim_" + r.id + "_ev"] = ev.value;
      lp.draft = draft;
      persist();
    });
    rubricBox.append(el("label", {}, r.label + "（1–5）", score), el("label", {}, "依据（摘出原文）", ev));
  }

  const status = el("p", { className: "status-text" });
  status.textContent = String(draft.status || "");

  const hintState = isRetry && draft.retry ? draft.retry.hints : lp.hints;
  const setHintState = (next: HintState) => {
    if (isRetry && draft.retry) {
      draft.retry.hints = next;
      lp.draft = draft;
    } else {
      lp.hints = next;
    }
    persist().then(render);
  };

  root.append(
    el(
      "div",
      { className: "card stack" },
      el("h2", { text: "写出查询" }),
      sqlTa,
      el("h2", { text: level.limitation.prompt }),
      el("p", {
        className: "notice",
        text: "查询结果和局限说明分开判定。说明未交或未按量表处理时，不能只因查询通过就掌握。",
      }),
      limTa,
      el("p", {
        className: "muted",
        text: "这是自评：提交时结合自评量表与本机内容规则校验，不经由 AI 评分。量表分数默认是 4 分，但默认分数本身不算通过；已提交说明、每个维度摘出原文、均分 ≥4/5，并且局限说明内容通过本机规则校验时，这次自评才算这一次对说明的判定。",
      }),
      rubricBox,
      el("button", {
        className: "btn",
        text: "提交查询与说明",
        onClick: async () => {
          const hs = unlockAfterSubmit(hintState);
          if (isRetry && draft.retry) draft.retry.hints = hs;
          else lp.hints = hs;
          const res = await judgeSql(colNames, level.schema.rows, sqlTa.value);
          let sqlPass = false;
          let fb: FeedbackBlocks;
          if (!res.ok) {
            fb = {
              wrong: "语句没有运行起来：" + res.error,
              why: "没有结果表，不能据此做决定。",
              next: "先修好能运行的查询，再谈结论。",
            };
          } else {
            sqlPass = resultsMatch(res.result, level.expectedRows, level.expectedColumns);
            if (!sqlPass) {
              fb = {
                wrong: "查询结果与题目要求不符。得到：" + JSON.stringify(res.result.values),
                why: "可能漏了日期、事件过滤，或返回的不是 event_id/firm_id。",
                next: isRetry
                  ? "确认本题的日期范围和事件名，并同时过滤。"
                  : "确认上周日期范围，并同时过滤 export_consult。",
              };
            } else {
              fb = {
                wrong: isRetry
                  ? "查询结果正确。"
                  : "查询结果正确：1/f1、3/f1、4/f3。",
                why: "结果回答了这一周谁在用相关功能。",
                next: "还要单独说明这个数字不能证明什么。",
              };
            }
          }

          const scores = level.limitation.rubric.map((r: any) => ({
            id: r.id,
            score: displayedRubricScore(draft["lim_" + r.id + "_score"]),
            evidence: String(draft["lim_" + r.id + "_ev"] || ""),
          }));
          const limTopic = (level.limitation?.topic || "export_button") as LimitationTopic;
          const lim = writingMastery({
            essay: limTa.value,
            scores,
            rubricIds: level.limitation.rubric.map((r: any) => r.id),
            threshold: 4,
            contentProblems: limTa.value.trim()
              ? limitationCoversQuestion(limTa.value, { topic: limTopic })
              : [],
          });

          let mastered = false;
          let attemptOk = false;
          if (sqlPass && lim.mastered) {
            const wasMastered = lp.mastered;
            const m = markMastered("1-03", hs.usedHint3);
            mastered = m.mastered;
            attemptOk = m.attemptMastered;
            draft.masteryNote = m.note;
            if (attemptOk) {
              if (!wasMastered) applyMetrics({ trust: 2 });
              if (isRetry && draft.retry) draft.retry.active = false;
              draft.masteredOnRetry = isRetry;
              fb = {
                wrong:
                  "查询正确，局限说明也回答了这个结果不能证明" +
                  (limTopic === "download_button"
                    ? "所有律所都要一个下载案件材料的按钮"
                    : "所有律所都要一个导出按钮") +
                  "，并说明了范围或律所数量。",
                why: "结果回答了谁在用，说明也指出了不能证明全体律所都要该按钮。",
                next: "后面做决定时不要把点击当成全体需求。",
                metricsDelta: wasMastered ? undefined : { trust: 2 },
              };
            } else {
              fb = {
                wrong: "这一次用了提示 3，所以不算掌握。",
                why: m.note,
                next: "不用提示 3 再完成一次。查询和说明即使写对，用了提示 3 的这一次也不算掌握。",
              };
              if (!lp.mastered) {
                if (isRetry && draft.retry) {
                  // 提示 3 后继续抽下一道变体
                  draft.retry = startLevelRetry(VARIANTS_103, draft.retry);
                  draft.sql = "";
                  draft.limitation = "";
                  for (const key of Object.keys(draft)) {
                    if (key.startsWith("lim_")) delete draft[key];
                  }
                } else {
                  draft.pendingRetry = true;
                }
              }
            }
          } else if (sqlPass && !lim.mastered) {
            fb = {
              wrong: "查询通过，但局限说明未达标：" + lim.reasons.join("；"),
              why: "不能只因查询跑通就当作已经说明数字不能证明什么。",
              next: "补写说明，并在每个维度摘出原文依据。",
            };
            draft.masteryNote = "";
            if (!lp.mastered && !isRetry) draft.pendingRetry = true;
          } else {
            draft.masteryNote = "";
            if (!lp.mastered && !isRetry) draft.pendingRetry = true;
          }

          draft.sqlPass = sqlPass;
          draft.limPass = lim.mastered;
          draft.lastOk = attemptOk;
          draft.status = mastered ? "已掌握" : "未掌握";
          lp.lastFeedback = fb;
          lp.draft = draft;
          status.textContent = draft.status + (draft.masteryNote ? " · " + draft.masteryNote : "");
          status.setAttribute("data-tone", mastered ? "ok" : "bad");
          await persist();
          render();
        },
      }),
      status,
      lp.lastFeedback ? feedbackCard(lp.lastFeedback, !!draft.lastOk) : null,
      startPendingRetry("1-03"),
    ),
    isRetry
      ? hintPanelFor(hintState, level.hints, setHintState)
      : hintPanel("1-03", level.hints),
  );
  return root;
}

function renderLevel106() {
  const base = (content.levels as any)["1-06"];
  const lp = state.levels["1-06"];
  if (lp.status === "locked") return el("div", { className: "card", text: "请先掌握 1-03。" });
  const draft = lp.draft as any;
  const variant = activeRetryVariant("1-06");
  const level = variant || base;
  const isRetry = !!variant;
  const essayTopic = (level.essayTopic || "export") as EssayTopic;

  const essay = el("textarea", { className: "essay" }) as HTMLTextAreaElement;
  essay.value = String(draft.essay || "");
  essay.addEventListener("input", () => {
    draft.essay = essay.value;
    lp.draft = draft;
    persist();
  });

  const rubricBox = el("div", { className: "stack" });
  for (const r of level.rubric) {
    if (draft["s_" + r.id] === undefined || draft["s_" + r.id] === null || draft["s_" + r.id] === "") {
      draft["s_" + r.id] = 4;
    }
    const score = el("input", {
      type: "number",
      min: "1",
      max: "5",
      value: String(draft["s_" + r.id]),
    }) as HTMLInputElement;
    const ev = el("textarea", {
      rows: "2",
      placeholder: "摘出文中对应原文，不能只写「见正文」",
    }) as HTMLTextAreaElement;
    ev.value = String(draft["e_" + r.id] || "");
    score.addEventListener("input", () => {
      draft["s_" + r.id] = Number(score.value);
      lp.draft = draft;
      persist();
    });
    ev.addEventListener("input", () => {
      draft["e_" + r.id] = ev.value;
      lp.draft = draft;
      persist();
    });
    rubricBox.append(el("label", {}, r.label + "（1–5）", score), el("label", {}, "依据", ev));
  }

  const hintState = isRetry && draft.retry ? draft.retry.hints : lp.hints;
  const setHintState = (next: HintState) => {
    if (isRetry && draft.retry) {
      draft.retry.hints = next;
      lp.draft = draft;
    } else {
      lp.hints = next;
    }
    persist().then(render);
  };

  return el(
    "section",
    { className: "stack" },
    el(
      "div",
      { className: "card stack" },
      el("h1", {
        text: isRetry
        ? (lp.mastered ? "1-06 已掌握 · 通过变体：" : "1-06 重试 · 变体：") + variant.title
        : "1-06 " + level.title,
      }),
      isRetry ? retryNotice("1-06", variant.title, lp.mastered) : null,
      lp.usedHint3OnMasteryAttempt
        ? el("p", {
            className: "status-text",
            "data-tone": "warn",
            text: "之前有一次用了提示 3，那一次不算掌握。",
          })
        : null,
      el("p", { text: level.prompt }),
      essay,
      el("div", { className: "notice", text: level.selfAssessmentNote }),
      rubricBox,
      el("button", {
        className: "btn",
        text: "提交作文与自评",
        onClick: async () => {
          const hs = unlockAfterSubmit(hintState);
          if (isRetry && draft.retry) draft.retry.hints = hs;
          else lp.hints = hs;
          const scores = level.rubric.map((r: any) => ({
            id: r.id,
            score: displayedRubricScore(draft["s_" + r.id]),
            evidence: String(draft["e_" + r.id] || ""),
          }));
          const result = writingMastery({
            essay: essay.value,
            scores,
            rubricIds: level.rubric.map((r: any) => r.id),
            contentProblems: essay.value.trim() ? essayCoversRequirement(essay.value, essayTopic) : [],
          });
          let fb: FeedbackBlocks;
          let ok = false;
          if (!result.mastered) {
            fb = {
              wrong: result.reasons.join("；"),
              why: "没有独立评分时，必须作文已提交、每个维度摘出原文、均分 ≥4/5。",
              next: "按量表补写依据后重交。只给分数或只写「见正文」不算掌握。",
            };
            if (!lp.mastered && !isRetry) draft.pendingRetry = true;
          } else {
            const wasMastered = lp.mastered;
            const m = markMastered("1-06", hs.usedHint3);
            ok = m.attemptMastered;
            draft.masteryNote = m.note;
            if (m.attemptMastered) {
              if (!wasMastered) applyMetrics({ trust: 2 });
              if (isRetry && draft.retry) draft.retry.active = false;
              draft.masteredOnRetry = isRetry;
              fb = {
                wrong: "自评满足掌握条件。",
                why: "作文写出了谁和场景、可检查的完成标准，以及标出的假设和验证办法，并且每个维度都有原文依据。",
                next: "这页说明可作后续作品集素材。自评分不把项目验收线标成通过。",
                metricsDelta: wasMastered ? undefined : { trust: 2 },
              };
            } else {
              fb = {
                wrong: "这一次用了提示 3，所以不算掌握。",
                why: m.note,
                next: "不用提示 3 再完成一次。",
              };
              if (!lp.mastered) {
                if (isRetry && draft.retry) {
                  draft.retry = startLevelRetry(VARIANTS_106, draft.retry);
                  draft.essay = "";
                  for (const key of Object.keys(draft)) {
                    if (key.startsWith("s_") || key.startsWith("e_")) delete draft[key];
                  }
                } else {
                  draft.pendingRetry = true;
                }
              }
            }
          }
          draft.lastOk = ok;
          lp.lastFeedback = fb;
          lp.draft = draft;
          await persist();
          render();
        },
      }),
      lp.lastFeedback ? feedbackCard(lp.lastFeedback, !!draft.lastOk) : null,
      draft.masteryNote
        ? el("p", {
            className: "status-text",
            "data-tone": lp.mastered ? "ok" : "warn",
            text: String(draft.masteryNote),
          })
        : null,
      startPendingRetry("1-06"),
    ),
    isRetry ? hintPanelFor(hintState, level.hints, setHintState) : hintPanel("1-06", level.hints),
  );
}

function renderLevel112() {
  const base = (content.levels as any)["1-12"];
  const lp = state.levels["1-12"];
  if (lp.status === "locked") return el("div", { className: "card", text: "请先掌握 1-06。" });
  const draft = lp.draft as any;
  const variant = activeRetryVariant("1-12");
  const level = variant || base;
  const isRetry = !!variant;

  const code = el("textarea", { className: "code", rows: "18" }) as HTMLTextAreaElement;
  code.value = String(draft.code || level.starter);
  code.addEventListener("input", () => {
    draft.code = code.value;
    lp.draft = draft;
    persist();
  });

  const status = el("p", { className: "status-text" });
  status.textContent = String(draft.status || "");

  const hintState = isRetry && draft.retry ? draft.retry.hints : lp.hints;
  const setHintState = (next: HintState) => {
    if (isRetry && draft.retry) {
      draft.retry.hints = next;
      lp.draft = draft;
    } else {
      lp.hints = next;
    }
    persist().then(render);
  };

  return el(
    "section",
    { className: "stack" },
    el(
      "div",
      { className: "card stack" },
      el("h1", {
        text: isRetry
        ? (lp.mastered ? "1-12 已掌握 · 通过变体：" : "1-12 重试 · 变体：") + variant.title
        : "1-12 " + level.title,
      }),
      isRetry ? retryNotice("1-12", variant.title, lp.mastered) : null,
      lp.usedHint3OnMasteryAttempt
        ? el("p", {
            className: "status-text",
            "data-tone": "warn",
            text: "之前有一次用了提示 3，那一次不算掌握。",
          })
        : null,
      el("p", { text: level.prompt }),
      code,
      el("button", {
        className: "btn",
        text: "运行并提交",
        onClick: async () => {
          const hs = unlockAfterSubmit(hintState);
          if (isRetry && draft.retry) draft.retry.hints = hs;
          else lp.hints = hs;
          status.textContent = "正在准备…";
          status.removeAttribute("data-tone");
          const run = await pythonRunner.run(code.value, "result", (s) => { status.textContent = s; });
          let fb: FeedbackBlocks;
          let ok = false;
          if (!run.ok) {
            fb = {
              wrong: "程序报错：" + run.error,
              why: "列表没有生成，不能据此下结论。",
              next: "先看报错指向哪一行，再改。",
            };
            if (!lp.mastered && !isRetry) draft.pendingRetry = true;
          } else {
            const expected = expectedOrganize(level.items);
            const pass = organizeMatches(run.result, expected);
            if (!pass) {
              fb = {
                wrong: "返回结果不符合要求。得到：" + JSON.stringify(run.result),
                why: "请检查三类字段是否分开、空字符串是否保留且 missing 为真、推断是否误入 fact。",
                next: "按 kind 把原文只放进对应字段，空条目不要丢掉。",
              };
              if (!lp.mastered && !isRetry) draft.pendingRetry = true;
            } else {
              const wasMastered = lp.mastered;
              const m = markMastered("1-12", hs.usedHint3);
              ok = m.attemptMastered;
              draft.masteryNote = m.note;
              if (m.attemptMastered) {
                if (!wasMastered) applyMetrics({ trust: 2 });
                if (isRetry && draft.retry) draft.retry.active = false;
                draft.masteredOnRetry = isRetry;
                fb = {
                  wrong: "列表收齐，三类字段分开，空条目正确保留。",
                  why: "整理方式让事实、用户解释和我方推断可以分开看。",
                  next: "后续分析时不要把推断当成已核对事实。",
                  metricsDelta: wasMastered ? undefined : { trust: 2 },
                };
              } else {
                fb = {
                  wrong: "这一次用了提示 3，所以不算掌握。",
                  why: m.note,
                  next: "不用提示 3 再完成一次。",
                };
                ok = false;
                if (!lp.mastered) {
                  if (isRetry && draft.retry) {
                    draft.retry = startLevelRetry(VARIANTS_112, draft.retry);
                    draft.code = undefined;
                  } else {
                    draft.pendingRetry = true;
                  }
                }
              }
            }
          }
          draft.lastOk = ok;
          draft.status = ok ? "已掌握" : "未掌握";
          status.textContent = draft.status + (draft.masteryNote ? " · " + draft.masteryNote : "");
          status.setAttribute("data-tone", ok ? "ok" : "bad");
          lp.lastFeedback = fb;
          lp.draft = draft;
          await persist();
          render();
        },
      }),
      status,
      lp.lastFeedback ? feedbackCard(lp.lastFeedback, !!draft.lastOk) : null,
      startPendingRetry("1-12"),
    ),
    isRetry ? hintPanelFor(hintState, level.hints, setHintState) : hintPanel("1-12", level.hints),
  );
}


function renderReview() {
  if (!state.levels["1-01"].mastered) {
    return el("div", { className: "card", text: "请先掌握 1-01，再进入复习回合。" });
  }
  const review = content.review as any;
  if (!state.reviewVariantId) {
    state.reviewVariantId = Math.random() < 0.5 ? review.variants[0].id : review.variants[1].id;
  }
  const variant = review.variants.find((v: any) => v.id === state.reviewVariantId) || review.variants[0];
  const draft = state.reviewDraft as any;
  const fields = el("div", { className: "stack" });
  for (const f of variant.fields) {
    const ta = el("textarea", { rows: "2" }) as HTMLTextAreaElement;
    ta.value = String(draft[f.id] || "");
    ta.addEventListener("input", () => { draft[f.id] = ta.value; state.reviewDraft = draft; persist(); });
    fields.append(el("label", {}, f.label, ta));
  }

  // Reuse 1-01 hint state bucket under a virtual key by storing on reviewDraft
  if (!state.levels["review"]) {
    (state.levels as any)["review"] = {
      status: "open",
      mastered: false,
      usedHint3OnMasteryAttempt: false,
      draft: {},
      hints: emptyHintState(),
    };
  }
  const lp = state.levels["review"];

  return el("section", { className: "stack" },
    el("div", { className: "card stack" },
      el("h1", { text: review.title }),
      el("p", { text: review.note }),
      el("p", { className: "muted", text: "本题变体：" + variant.title + "（不重复正题“导出咨询记录”）" }),
      el("p", { text: variant.prompt }),
      fields,
      el("button", {
        className: "btn",
        text: "提交复习",
        onClick: async () => {
          lp.hints = unlockAfterSubmit(lp.hints);
          const judged = judgeReview(variant.id, {
            who: String(draft.who || ""),
            situation: String(draft.situation || ""),
            goal: String(draft.goal || ""),
            done: String(draft.done || ""),
          });
          const okShape = judged.ok;
          let fb: FeedbackBlocks;
          let ok = false;
          if (!okShape) {
            fb = {
              wrong: judged.reason,
              why: "复习目标仍是 1.A.1：谁、场景、要完成什么、怎样算完成。",
              next: "对照变体原话补全四项。",
            };
          } else if (lp.hints.usedHint3) {
            fb = {
              wrong: "内容方向可用，但这一次用了提示 3。",
              why: "用了提示 3 才完成的这一次不算掌握。",
              next: "换另一道变体，不用提示 3 再完成。",
            };
          } else {
            ok = true;
            state.reviewDone = true;
            fb = {
              wrong: "改写包含谁、场景、要完成什么、怎样算完成。",
              why: "与 1-01 目标一致，且未复用导出咨询记录正题。",
              next: "到期复习仍从变体里抽，避免只记住正题措辞。",
            };
          }
          draft.lastOk = ok;
          lp.lastFeedback = fb;
          state.reviewDraft = draft;
          await persist();
          render();
        },
      }),
      lp.lastFeedback ? feedbackCard(lp.lastFeedback, !!draft.lastOk) : null,
    ),
    hintPanel("review", review.hints),
  );
}

function render() {
  applyStatuses();
  app.replaceChildren();
  const top = el("header", { className: "topbar" },
    el("div", { className: "brand", text: "清澜科技 · 第 1 章 单元 1（待专家/试玩复核，不称为阶段 2 完成）" }),
    metricBar(),
  );
  const main = el("main", { className: "layout" }, nav());
  const panel = el("div", { className: "stack" });
  let body: HTMLElement;
  switch (state.currentScreen) {
    case "U1-SKIP":
    case "U2-SKIP":
    case "U3-SKIP":
    case "U4-SKIP":
    case "U5-SKIP":
    case "U6-SKIP":
      body = renderSkipTest(state.currentScreen);
      break;
    case "D0":
      body = renderDiagnostic();
      break;
    case "1-02":
      body = renderLevel102View(viewCtx());
      break;
    case "1-03":
      body = renderLevel103();
      break;
    case "1-04":
      body = renderLevel104Or105View(viewCtx(), "1-04");
      break;
    case "1-05":
      body = renderLevel104Or105View(viewCtx(), "1-05");
      break;
    case "1-06":
      body = renderLevel106();
      break;
    case "1-12":
      body = renderLevel112();
      break;
    case "review":
      body = renderReview();
      break;
    case "1-01":
    default:
      body = renderLevel101();
      break;
  }
  panel.append(body);
  main.append(panel);
  app.append(top, main);
}

async function boot() {
  state = await loadProgress();
  // Ensure company/product names
  state.company = "清澜科技";
  state.product = "清澜助手";
  if (!state.levels["1-01"]) {
    state = defaultProgress(content.metrics as any);
  }
  if (!state.skipTests) state.skipTests = {};
  applyStatuses();
  // Open directly into 1-01, no welcome page
  if (!state.currentScreen) state.currentScreen = "1-01";
  await persist();
  render();

  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch (e) {
      console.warn("SW register failed", e);
    }
  }
}

boot();
