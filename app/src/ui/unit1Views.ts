/**
 * 阶段 2 单元 1 新增关卡（1-02 决策、1-04 SQL、1-05 SQL）与单元 1 跳级测验（U1-SKIP 首套与套 B）界面。
 */
import type { FeedbackBlocks, Metrics, ProgressState } from "../types";
import { CHAPTER1_UNITS, getLevelContent, getReviewedSkipQuiz } from "../content/registry";
import {
  getSkipRecord,
  enterSkipTest,
  leaveSkipTest,
  saveSkipDraft,
  submitSkipQuestion,
  restoreSkipAnswer,
  skipStatusLabel,
  getActiveSkipQuestions,
  startSkipRetake,
  evaluateSkipTest,
  type SkipQuestionDef,
} from "../engine/skipTest";
import { unlockAfterSubmit } from "../engine/hints";
import {
  getSql,
  createTableDb,
  runQuery,
  evaluateSqlItem,
  type SqlItemSpec,
} from "../engine/sqlJudge";
import {
  gradeDecisionSteps,
  settlement102,
  settlement104,
  settlement105,
  createU1SkipGrader,
  SELF_ASSESSMENT_NOTICE,
  type DecisionStep,
} from "../engine/skipGrading";
import { displayedRubricScore } from "../engine/rubricScore";

export type ViewContext = {
  state: ProgressState;
  el: <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    props?: Record<string, any>,
    ...children: (Node | string | null | false | undefined)[]
  ) => HTMLElementTagNameMap[K];
  feedbackCard: (fb: FeedbackBlocks, ok: boolean) => HTMLElement;
  hintPanel: (levelId: string, hints: string[]) => HTMLElement;
  activeRetryVariant: (levelId: string) => any | null;
  retryNotice: (levelId: string, variantTitle: string, mastered: boolean) => HTMLElement;
  startPendingRetry: (levelId: string) => HTMLElement | null;
  markMastered: (levelId: string, usedHint3: boolean) => { mastered: boolean; attemptMastered: boolean; note: string };
  settleLevelMetrics: (levelId: string, delta: Partial<Metrics>, isMastery: boolean) => void;
  settleUnit1SkipMetrics: () => void;
  persist: () => Promise<void>;
  render: () => void;
};

const TYPE_LABEL: Record<string, string> = {
  decision: "决策",
  sql: "SQL",
  python: "Python",
  writing: "写作",
};

function renderDataTable(
  el: ViewContext["el"],
  columns: string[],
  rows: unknown[][],
  caption?: string,
) {
  const table = el("table", { className: "data-table" });
  if (caption) table.append(el("caption", { className: "muted", text: caption }));
  const thead = el("thead", {}, el("tr", {}, ...columns.map((c) => el("th", { text: c }))));
  const tbody = el(
    "tbody",
    {},
    ...rows.map((r) => el("tr", {}, ...r.map((cell) => el("td", { text: String(cell ?? "") })))),
  );
  table.append(thead, tbody);
  return el("div", { className: "table-wrap", style: "overflow-x:auto" }, table);
}

/** 1-02：五个追问挖场景（正题 + 变体 A/B，按关结算、不逐题累加、不扣现金） */
export function renderLevel102View(ctx: ViewContext): HTMLElement {
  const { state, el } = ctx;
  const base = getLevelContent<any>("1-02");
  const lp = state.levels["1-02"];
  const draft = (lp.draft || {}) as Record<string, any>;
  const variant = ctx.activeRetryVariant("1-02");
  const active = variant || base;
  const steps = (active.steps || []) as DecisionStep[];
  const selections = (draft.selections || {}) as Record<string, string>;

  const root = el("section", { className: "stack" });
  root.append(
    el(
      "div",
      { className: "card stack" },
      el("h1", { text: "1-02 " + active.title }),
      !variant ? el("p", { className: "muted", text: base.storyIntro }) : null,
      variant ? ctx.retryNotice("1-02", variant.title, lp.mastered) : null,
      el("p", { text: active.scenario }),
      el("p", {
        className: "muted",
        text: "规则：共 5 步追问，每步 1 分，答对 ≥4/5（≥80%）且本次未使用提示 3 记为掌握。每步反馈仅作过程参考，公司指标按整关结算，不逐题累加、不扣现金。",
      }),
    ),
  );

  const formCard = el("div", { className: "card stack" });
  for (const step of steps) {
    const stepBox = el("fieldset", { className: "stack", "data-step": String(step.stepNum) });
    stepBox.append(el("legend", {}, el("strong", { text: "第 " + step.stepNum + " 步：" + step.title })));
    for (const opt of step.options) {
      const checked = selections[String(step.stepNum)] === opt.key;
      const radio = el("input", {
        type: "radio",
        name: "l102_step_" + step.stepNum,
        value: opt.key,
        "data-step-opt": step.stepNum + "-" + opt.key,
      }) as HTMLInputElement;
      radio.checked = checked;
      radio.addEventListener("change", () => {
        draft.selections = { ...(draft.selections || {}), [String(step.stepNum)]: opt.key };
        lp.draft = draft;
        ctx.persist();
      });
      stepBox.append(
        el(
          "label",
          { className: "radio-row" },
          radio,
          el("span", { text: " 选项 " + opt.key + "：" + opt.text }),
        ),
      );
    }

    // 仅在提交后展示当步过程反馈
    const prevStepRes = Array.isArray(draft.lastStepResults)
      ? draft.lastStepResults.find((r: any) => r.stepNum === step.stepNum)
      : null;
    if (prevStepRes && prevStepRes.option) {
      const o = prevStepRes.option;
      stepBox.append(
        el(
          "div",
          { className: "feedback " + (o.isCorrect ? "ok" : "bad") },
          el("p", { text: "随后看到：" + (o.consequence || "") }),
          el("p", { className: "muted", text: "人物反应：" + (o.reaction || "") }),
          el("p", { text: (o.isCorrect ? "对在哪：" : "错在哪：") + o.feedback.wrong }),
          el("p", { text: "为什么：" + o.feedback.why }),
          el("p", { text: "下次怎么做：" + o.feedback.next }),
        ),
      );
    }

    formCard.append(stepBox);
  }

  const submitBtn = el("button", {
    className: "btn",
    text: "提交 1-02 全部 5 步判断",
    onClick: async () => {
      const curSel = (draft.selections || {}) as Record<string, string>;
      const res = gradeDecisionSteps(steps, curSel);
      if (!res.allAnswered) {
        lp.lastFeedback = {
          wrong: "还有追问步骤没有选择。",
          why: "1-02 需要完成全部 5 步判断后统一按关结算。",
          next: "请先为第 1 至第 5 步各选一个选项，再提交。",
        };
        draft.lastOk = false;
        await ctx.persist();
        ctx.render();
        return;
      }

      lp.hints = unlockAfterSubmit(lp.hints);
      draft.lastStepResults = res.stepResults;
      const usedHint3 = lp.hints.usedHint3;
      const usedHint12OrRetry = lp.hints.highestViewed >= 1 || lp.hints.submissions > 1 || !!variant;
      const settle = settlement102({
        passed: res.passed,
        usedHint3,
        usedHint12OrRetry,
        primaryErrorKind: res.primaryErrorKind,
      });

      if (res.passed) {
        const m = ctx.markMastered("1-02", usedHint3);
        ctx.settleLevelMetrics("1-02", settle.delta, m.attemptMastered);
        draft.lastOk = m.attemptMastered;
        draft.masteryNote = "得分 " + res.score + "/" + res.total + "。" + m.note;
        if (m.attemptMastered) {
          if (draft.retry) draft.retry.active = false;
          draft.masteredOnRetry = !!variant;
          draft.pendingRetry = false;
        } else {
          draft.pendingRetry = true;
        }
        lp.lastFeedback = {
          wrong: "得分 " + res.score + "/" + res.total + (m.attemptMastered ? "（已达到 ≥80% 掌握线）。" : "（借助提示 3 完成，本次不算掌握）。"),
          why: settle.narrative,
          next: m.attemptMastered
            ? base.storyOutro
            : "请点击下方「开始变体重试」，在不看提示 3 的情况下再完成一次。",
        };
      } else {
        ctx.settleLevelMetrics("1-02", settle.delta, false);
        draft.lastOk = false;
        draft.pendingRetry = true;
        draft.masteryNote = "得分 " + res.score + "/" + res.total + "（未达到 ≥4/5 掌握线）。";
        lp.lastFeedback = {
          wrong: "得分 " + res.score + "/" + res.total + "，未达到 ≥80% 掌握线。",
          why: settle.narrative,
          next: "查看上方未得分步骤的三段反馈，随后可点击「开始变体重试」换一道同目标变体再试。",
        };
      }
      lp.draft = draft;
      await ctx.persist();
      ctx.render();
    },
  });

  formCard.append(submitBtn);
  if (draft.masteryNote) {
    formCard.append(el("p", { className: "status-text", "data-tone": draft.lastOk ? "ok" : "warn", text: String(draft.masteryNote) }));
  }
  if (lp.lastFeedback) {
    formCard.append(ctx.feedbackCard(lp.lastFeedback, !!draft.lastOk));
  }
  const retryEl = ctx.startPendingRetry("1-02");
  if (retryEl) formCard.append(retryEl);
  if (lp.mastered) {
    formCard.append(
      el("button", {
        className: "btn secondary",
        text: "进入下一关：1-03 查谁在用导出",
        onClick: async () => {
          state.currentScreen = "1-03";
          await ctx.persist();
          ctx.render();
        },
      }),
    );
  }
  root.append(formCard, ctx.hintPanel("1-02", active.hints || []));
  return root;
}

/** 1-04 / 1-05：SQL 关（正题 + 变体 A/B，样例 + 隐含判题行双跑，1-05 严格行序比对） */
export function renderLevel104Or105View(ctx: ViewContext, levelId: "1-04" | "1-05"): HTMLElement {
  const { state, el } = ctx;
  const base = getLevelContent<any>(levelId);
  const lp = state.levels[levelId];
  const draft = (lp.draft || {}) as Record<string, any>;
  const variant = ctx.activeRetryVariant(levelId);
  const active = variant || base;
  const nextId = levelId === "1-04" ? "1-05" : "1-06";
  const nextTitle = levelId === "1-04" ? "1-05 排序找重度用户" : "1-06 一页需求说明";

  const root = el("section", { className: "stack" });
  const schemaList = el(
    "ul",
    { className: "muted" },
    ...(base.schemaDocs || []).map((c: any) =>
      el("li", { text: c.name + "（" + c.type + "）：" + c.desc }),
    ),
  );

  root.append(
    el(
      "div",
      { className: "card stack" },
      el("h1", { text: levelId + " " + active.title }),
      !variant ? el("p", { className: "muted", text: base.storyIntro }) : null,
      variant ? ctx.retryNotice(levelId, variant.title, lp.mastered) : null,
      el("p", { text: active.prompt }),
      el("h2", { text: "表结构：" + active.tableName }),
      schemaList,
      el("h2", { text: "样例数据（判题时还会合并隐含测试行" + (active.orderSensitive ? "，并严格校验排序顺序" : "") + "）" }),
      renderDataTable(el, active.columns, active.visibleRows),
    ),
  );

  const editor = el("textarea", {
    rows: "6",
    "data-sql-level": levelId,
    placeholder: "在这里输入 SQL 查询语句，例如 SELECT ...",
  }) as HTMLTextAreaElement;
  editor.value = String(draft.sql ?? "");
  editor.addEventListener("input", () => {
    draft.sql = editor.value;
    lp.draft = draft;
    ctx.persist();
  });

  const previewBox = el("div", { className: "stack", id: "sql-preview-" + levelId });
  if (draft.lastPreview) {
    previewBox.append(
      el("p", { className: "muted", text: "样例运行结果（共 " + draft.lastPreview.values.length + " 行）：" }),
      renderDataTable(el, draft.lastPreview.columns, draft.lastPreview.values),
    );
  }

  const runPreviewBtn = el("button", {
    className: "btn secondary",
    text: "在样例数据上试运行",
    onClick: async () => {
      const SQL = await getSql();
      const db = createTableDb(SQL, active.tableName, active.columns, active.visibleRows);
      try {
        const r = runQuery(db, editor.value.trim());
        previewBox.replaceChildren();
        if (!r.ok) {
          previewBox.append(el("p", { className: "status-text", "data-tone": "warn", text: "语法或运行错误：" + r.error }));
        } else {
          draft.lastPreview = r.result;
          previewBox.append(
            el("p", { className: "muted", text: "样例运行结果（共 " + r.result.values.length + " 行）：" }),
            renderDataTable(el, r.result.columns, r.result.values),
          );
        }
      } finally {
        db.close();
      }
    },
  });

  const submitBtn = el("button", {
    className: "btn",
    text: "提交并判题",
    onClick: async () => {
      lp.hints = unlockAfterSubmit(lp.hints);
      const SQL = await getSql();
      const evalRes = evaluateSqlItem(SQL, active as SqlItemSpec, editor.value);
      if (evalRes.visibleResult) draft.lastPreview = evalRes.visibleResult;

      const usedHint3 = lp.hints.usedHint3;
      const usedHint12OrRetry = lp.hints.highestViewed >= 1 || lp.hints.submissions > 1 || !!variant;
      const settle =
        levelId === "1-04"
          ? settlement104({
              passed: evalRes.ok,
              usedHint3,
              usedHint12OrRetry,
              missingDate: !evalRes.ok && /日期|时间/.test(evalRes.feedback.wrong + " " + evalRes.feedback.why),
            })
          : settlement105({
              passed: evalRes.ok,
              usedHint3,
              usedHint12OrRetry,
            });

      if (evalRes.ok) {
        const m = ctx.markMastered(levelId, usedHint3);
        ctx.settleLevelMetrics(levelId, settle.delta, m.attemptMastered);
        draft.lastOk = m.attemptMastered;
        draft.masteryNote = m.note;
        if (m.attemptMastered) {
          if (draft.retry) draft.retry.active = false;
          draft.masteredOnRetry = !!variant;
          draft.pendingRetry = false;
        } else {
          draft.pendingRetry = true;
        }
        lp.lastFeedback = {
          wrong: evalRes.feedback.wrong,
          why: settle.narrative,
          next: m.attemptMastered ? base.storyOutro : "请点击下方「开始变体重试」，在不看提示 3 的情况下再完成一次。",
        };
      } else {
        ctx.settleLevelMetrics(levelId, settle.delta, false);
        draft.lastOk = false;
        draft.pendingRetry = true;
        draft.masteryNote = "测试未全通过，尚未掌握。";
        lp.lastFeedback = evalRes.feedback;
      }
      lp.draft = draft;
      await ctx.persist();
      ctx.render();
    },
  });

  const workCard = el(
    "div",
    { className: "card stack" },
    el("label", { htmlFor: "sql-input-" + levelId, text: "SQL 查询语句：" }),
    editor,
    el("div", { className: "row" }, runPreviewBtn, submitBtn),
    previewBox,
  );

  if (draft.masteryNote) {
    workCard.append(el("p", { className: "status-text", "data-tone": draft.lastOk ? "ok" : "warn", text: String(draft.masteryNote) }));
  }
  if (lp.lastFeedback) {
    workCard.append(ctx.feedbackCard(lp.lastFeedback, !!draft.lastOk));
  }
  const retryEl = ctx.startPendingRetry(levelId);
  if (retryEl) workCard.append(retryEl);
  if (lp.mastered) {
    workCard.append(
      el("button", {
        className: "btn secondary",
        text: "进入下一关：" + nextTitle,
        onClick: async () => {
          state.currentScreen = nextId;
          await ctx.persist();
          ctx.render();
        },
      }),
    );
  }

  root.append(workCard, ctx.hintPanel(levelId, active.hints || []));
  return root;
}

/** 单元 1 跳级测验完整界面（U1-SKIP 首套 + U1-SKIP-B 重考套，无提示、支持保存续做与同轮重考保留已达标题型） */
export function renderSkipTestView(ctx: ViewContext, skipId: string): HTMLElement {
  const { state, el } = ctx;
  const quiz = getReviewedSkipQuiz(skipId);
  const root = el("section", { className: "stack" });
  if (!quiz) {
    root.append(el("div", { className: "card", text: skipId + " 单元跳级测验尚未开放（题库待评审交付）。" }));
    return root;
  }

  const rec = getSkipRecord(state, quiz);
  if (rec.status === "not_started" || rec.status === "left") {
    enterSkipTest(state, quiz);
  }
  const unit = CHAPTER1_UNITS.find((u) => u.skipTestId === skipId);
  const requiredTypes = unit?.skipRequiredTypes || [];
  const activeSlots = getActiveSkipQuestions(quiz, rec);
  const evaluation = evaluateSkipTest(quiz, rec, requiredTypes);
  const grader = createU1SkipGrader(getSql);

  // 顶部状态条
  const statusPills = activeSlots.map((slot) => {
    const q = slot.question;
    const r = rec.results[q.id];
    const d = rec.drafts[q.id];
    let text = (TYPE_LABEL[q.type] || q.type) + "（" + q.id + "）：";
    if (slot.carriedOver && r?.passed) {
      text += "沿用此前达标记录（第 " + slot.carriedOver.fromAttempt + " 次作答）";
    } else if (r?.submitted) {
      text += r.passed ? "已提交 · 达标" : "已提交 · 未达标";
    } else if (d && Object.keys(d).length > 0) {
      text += "已保存草稿";
    } else {
      text += "未开始";
    }
    return el("li", { "data-skip-slot": slot.slotId, "data-skip-qid": q.id, text });
  });

  root.append(
    el(
      "div",
      { className: "card stack" },
      el("h1", { text: quiz.id + " " + quiz.title }),
      el("p", {
        className: "notice",
        text: "跳级测验模式：无提示、无 AI 帮助。必须三种题型（决策、SQL、写作）全部提交并各自达标，才记为单元 1 完成。可随时保存离开，下次从停下的位置继续。",
      }),
      el("p", {
        className: "status-text",
        "data-skip-status": rec.status,
        text: "测验状态：" + skipStatusLabel(rec) + "（第 " + Math.max(1, rec.attempts) + " 次作答）",
      }),
      el("ul", { className: "muted" }, ...statusPills),
    ),
  );

  // 若已通过，展示通过结果与汇总结算
  if (rec.status === "passed") {
    ctx.settleUnit1SkipMetrics();
    root.append(
      el(
        "div",
        { className: "card stack", id: "skip-passed-summary" },
        el("h2", { text: "单元 1 跳级测验已通过（单元 1 记为完成）" }),
        el("p", { text: quiz.summaryStory || "单元 1 目标已全部达标。" }),
        el("p", {
          className: "notice",
          text: "本单元已通过跳级测验。单元里的知识点仍会在 1、3、7、21 天后复习，可在复习中心查看。跳级不跳过 Boss 1、后测或作品集。",
        }),
        el("p", { className: "muted", text: "写作题型说明：" + SELF_ASSESSMENT_NOTICE + "。" }),
        el("p", { className: "muted", text: "单元 2 尚未交付，后续单元交付后将自动开放。" }),
      ),
    );
  }

  // 若全部提交但未通过，展示整套结果页与「针对未过的题型再试」入口
  if (rec.status === "failed") {
    const summaryList = el(
      "ul",
      { className: "stack" },
      ...activeSlots.map((slot) => {
        const q = slot.question;
        const r = rec.results[q.id];
        const label = TYPE_LABEL[q.type] || q.type;
        let detail: string;
        if (slot.carriedOver && r?.passed) {
          detail = label + "：沿用此前达标记录（第 " + slot.carriedOver.fromAttempt + " 次作答，" + q.id + "）";
        } else if (r?.passed) {
          detail = label + "（" + q.id + "）：本次作答 · 达标";
        } else {
          detail = label + "（" + q.id + "）：本次作答 · 未达标 — " + (r?.reason || "");
        }
        return el("li", { text: detail });
      }),
    );

    root.append(
      el(
        "div",
        { className: "card stack", id: "skip-failed-summary" },
        el("h2", { text: "本次跳级测验未通过（单元 1 尚未记为完成）" }),
        el("p", {
          className: "muted",
          text: "未通过不扣公司指标，已掌握的常规关保留。同一轮重考会保留你已经达标的题型，未达标题型会切换到同目标新题（套 B）。",
        }),
        summaryList,
        el(
          "div",
          { className: "row" },
          el("button", {
            className: "btn",
            id: "skip-retake-btn",
            text: "针对未过的题型再试",
            onClick: async () => {
              startSkipRetake(state, quiz);
              await ctx.persist();
              ctx.render();
            },
          }),
          el("button", {
            className: "btn secondary",
            text: "回到单元逐关学习",
            onClick: async () => {
              const firstTodo = ["1-01", "1-02", "1-03", "1-04", "1-05", "1-06"].find(
                (id) => !state.levels[id]?.mastered,
              );
              state.currentScreen = firstTodo || "1-01";
              await ctx.persist();
              ctx.render();
            },
          }),
        ),
      ),
    );
  }

  // 逐题型渲染卡片
  for (const slot of activeSlots) {
    const q = slot.question as SkipQuestionDef & Record<string, any>;
    const r = rec.results[q.id];
    const answer = restoreSkipAnswer(rec, q.id);
    const locked = rec.status === "passed" || (!!slot.carriedOver && !!r?.passed);
    const card = el("div", {
      className: "card stack",
      "data-skip-card": q.id,
      "data-skip-type": q.type,
    });

    card.append(
      el("h2", { text: (TYPE_LABEL[q.type] || q.type) + " · " + q.id + (q.title ? " " + q.title : "") }),
    );

    if (slot.carriedOver && r?.passed) {
      card.append(
        el("p", {
          className: "status-text",
          "data-tone": "ok",
          text: "沿用此前达标记录（第 " + slot.carriedOver.fromAttempt + " 次作答，" + q.id + "），本题无需重做。",
        }),
      );
      if (q.type === "writing") {
        card.append(el("p", { className: "muted", text: SELF_ASSESSMENT_NOTICE + "。" }));
      }
      root.append(card);
      continue;
    }

    if (q.type === "decision") {
      card.append(el("p", { text: String(q.scenario || q.prompt || "") }));
      const selections: Record<string, string> = { ...((answer.selections as Record<string, string>) || {}) };
      const steps = (q.steps || []) as DecisionStep[];
      for (const step of steps) {
        const fs = el("fieldset", { className: "stack" });
        fs.append(el("legend", {}, el("strong", { text: step.stepNum + ". " + step.title })));
        for (const opt of step.options) {
          const radio = el("input", {
            type: "radio",
            name: q.id + "_step_" + step.stepNum,
            value: opt.key,
            disabled: locked,
            "data-skip-opt": q.id + "-" + step.stepNum + "-" + opt.key,
          }) as HTMLInputElement;
          radio.checked = selections[String(step.stepNum)] === opt.key;
          radio.addEventListener("change", () => {
            selections[String(step.stepNum)] = opt.key;
            saveSkipDraft(state, quiz, q.id, { selections: { ...selections } });
            ctx.persist();
          });
          fs.append(el("label", { className: "radio-row" }, radio, el("span", { text: " " + opt.key + ". " + opt.text })));
        }
        card.append(fs);
      }
      if (!locked) {
        card.append(
          el("button", {
            className: "btn",
            "data-skip-submit": q.id,
            text: "提交决策题（" + q.id + "）",
            onClick: async () => {
              await submitSkipQuestion(state, quiz, q.id, { selections }, grader, requiredTypes);
              if (rec.status === "passed") ctx.settleUnit1SkipMetrics();
              await ctx.persist();
              ctx.render();
            },
          }),
        );
      }
    } else if (q.type === "sql") {
      card.append(
        el("p", { text: String(q.prompt || "") }),
        renderDataTable(el, q.columns || [], q.visibleRows || [], "表 " + q.tableName + " 样例数据（判题合并隐含行并严格校验行序）"),
      );
      const sqlTa = el("textarea", {
        rows: "5",
        disabled: locked,
        "data-skip-sql": q.id,
        placeholder: "输入 SQL 查询（须包含 ORDER BY）...",
      }) as HTMLTextAreaElement;
      sqlTa.value = String(answer.sql ?? "");
      const limTa = el("textarea", {
        rows: "2",
        disabled: locked,
        "data-skip-limitation": q.id,
        placeholder: "用一句话说明：这个查询结果能不能证明所有律所都需要该按钮？为什么？",
      }) as HTMLTextAreaElement;
      limTa.value = String(answer.limitation ?? "");

      const saveSqlDraft = () => {
        saveSkipDraft(state, quiz, q.id, { sql: sqlTa.value, limitation: limTa.value });
        ctx.persist();
      };
      sqlTa.addEventListener("input", saveSqlDraft);
      limTa.addEventListener("input", saveSqlDraft);

      const preview = el("div", { className: "stack" });
      card.append(
        el("label", { text: "SQL 查询：" }),
        sqlTa,
        el("label", { text: String(q.limitationPrompt || "数字局限说明：") }),
        limTa,
        ...(!locked
          ? [el(
              "div",
              { className: "row" },
              el("button", {
                className: "btn secondary",
                text: "在样例上试运行 SQL",
                onClick: async () => {
                  const SQL = await getSql();
                  const db = createTableDb(SQL, q.tableName, q.columns, q.visibleRows);
                  try {
                    const run = runQuery(db, sqlTa.value.trim());
                    preview.replaceChildren();
                    if (!run.ok) {
                      preview.append(el("p", { className: "status-text", "data-tone": "warn", text: "错误：" + run.error }));
                    } else {
                      preview.append(renderDataTable(el, run.result.columns, run.result.values, "样例运行结果"));
                    }
                  } finally {
                    db.close();
                  }
                },
              }),
              el("button", {
                className: "btn",
                "data-skip-submit": q.id,
                text: "提交 SQL 题（" + q.id + "）",
                onClick: async () => {
                  await submitSkipQuestion(
                    state,
                    quiz,
                    q.id,
                    { sql: sqlTa.value, limitation: limTa.value },
                    grader,
                    requiredTypes,
                  );
                  if (rec.status === "passed") ctx.settleUnit1SkipMetrics();
                  await ctx.persist();
                  ctx.render();
                },
              }),
            )]
          : []),
        preview,
      );
    } else if (q.type === "writing") {
      card.append(
        el("p", { text: String(q.prompt || "") }),
        el("p", {
          className: "notice",
          "data-self-assess-notice": q.id,
          text: SELF_ASSESSMENT_NOTICE + "。请先写正文，再逐项按 1–5 分自评，并从正文中摘录整段原文作为依据（只写「见正文」或仅前缀匹配不算依据）。",
        }),
      );
      const essayTa = el("textarea", {
        rows: "6",
        disabled: locked,
        "data-skip-essay": q.id,
        placeholder: "写清谁、在什么情况下、要完成什么、怎样算完成、一条未验证假设及验证办法...",
      }) as HTMLTextAreaElement;
      essayTa.value = String(answer.essay ?? "");

      const rubric = (q.rubric || []) as { id: string; label: string }[];
      const scoreSelects: Record<string, HTMLSelectElement> = {};
      const evidenceInputs: Record<string, HTMLInputElement> = {};

      const collectWritingAnswer = () => {
        const out: Record<string, unknown> = { essay: essayTa.value };
        for (const dim of rubric) {
          out["s_" + dim.id] = Number(scoreSelects[dim.id]?.value || 4);
          out["e_" + dim.id] = evidenceInputs[dim.id]?.value || "";
        }
        return out;
      };
      const saveW = () => {
        saveSkipDraft(state, quiz, q.id, collectWritingAnswer());
        ctx.persist();
      };
      essayTa.addEventListener("input", saveW);
      card.append(el("label", { text: "需求说明正文：" }), essayTa);

      for (const dim of rubric) {
        const sel = el(
          "select",
          { disabled: locked, "data-skip-score": q.id + "-" + dim.id },
          ...[1, 2, 3, 4, 5].map((n) => el("option", { value: String(n), text: n + " 分" })),
        ) as HTMLSelectElement;
        sel.value = String(displayedRubricScore(answer["s_" + dim.id]));
        sel.addEventListener("change", saveW);
        scoreSelects[dim.id] = sel;

        const ev = el("input", {
          type: "text",
          disabled: locked,
          "data-skip-evidence": q.id + "-" + dim.id,
          placeholder: "摘录正文中的整段原句作为本维依据",
        }) as HTMLInputElement;
        ev.value = String(answer["e_" + dim.id] ?? "");
        ev.addEventListener("input", saveW);
        evidenceInputs[dim.id] = ev;

        card.append(
          el(
            "div",
            { className: "stack" },
            el("label", { text: dim.label + "（自评 1–5 分）：" }),
            el("div", { className: "row" }, sel, ev),
          ),
        );
      }

      if (!locked) {
        card.append(
          el("button", {
            className: "btn",
            "data-skip-submit": q.id,
            text: "提交写作题与自评（" + q.id + "）",
            onClick: async () => {
              await submitSkipQuestion(state, quiz, q.id, collectWritingAnswer(), grader, requiredTypes);
              if (rec.status === "passed") ctx.settleUnit1SkipMetrics();
              await ctx.persist();
              ctx.render();
            },
          }),
        );
      }
    }

    if (r?.submitted) {
      card.append(
        el("p", {
          className: "status-text",
          "data-tone": r.passed ? "ok" : "warn",
          text: (r.passed ? "本题已达标。" : "本题未达标。") + (r.reason ? " " + r.reason : ""),
        }),
      );
      if (r.feedback) {
        card.append(ctx.feedbackCard(r.feedback, r.passed));
      }
    }

    root.append(card);
  }

  root.append(
    el(
      "div",
      { className: "row" },
      el("button", {
        className: "btn secondary",
        id: "skip-save-exit-btn",
        text: "保存进度并退出",
        onClick: async () => {
          leaveSkipTest(state, quiz);
          state.currentScreen = "1-01";
          await ctx.persist();
          ctx.render();
        },
      }),
      !evaluation.allSubmitted && rec.status !== "passed"
        ? el("span", { className: "muted", text: "还有 " + evaluation.unsubmittedQuestionIds.length + " 道题型未提交。" })
        : null,
    ),
  );

  return root;
}
