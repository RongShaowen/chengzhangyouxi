/**
 * 单元 1 新关（1-02）与单元 1 跳级测验（U1-SKIP 首套与套 B）判题与结算逻辑。
 */
import type { SqlJsStatic } from "sql.js";
import type { Metrics, FeedbackBlocks } from "../types";
import type { SkipGrader, SkipQuestionDef } from "./skipTest";
import { evaluateSqlItem, type SqlItemSpec } from "./sqlJudge";
import { writingMastery, type RubricScore } from "./writing";

export type DecisionOption = {
  key: string;
  text: string;
  isCorrect: boolean;
  errorKind?: "confirm_solution" | "unverified_fact";
  consequence?: string;
  reaction?: string;
  feedback: FeedbackBlocks;
};

export type DecisionStep = {
  stepNum: number;
  title: string;
  options: DecisionOption[];
};

export type DecisionGradeResult = {
  allAnswered: boolean;
  score: number;
  total: number;
  passed: boolean;
  primaryErrorKind: "confirm_solution" | "unverified_fact" | null;
  stepResults: {
    stepNum: number;
    selectedKey?: string;
    isCorrect: boolean;
    option?: DecisionOption;
  }[];
};

/** 评分 5 步决策题（1-02、U1-SKIP-1、U1-SKIP-B1）：≥4/5（≥80%）达标。 */
export function gradeDecisionSteps(
  steps: DecisionStep[],
  selections: Record<string, string>,
): DecisionGradeResult {
  let score = 0;
  let allAnswered = true;
  let hasUnverified = false;
  let hasConfirmSolution = false;

  const stepResults = steps.map((step) => {
    const key = selections[String(step.stepNum)];
    const opt = step.options.find((o) => o.key === key);
    if (!opt) {
      allAnswered = false;
      return { stepNum: step.stepNum, selectedKey: key, isCorrect: false };
    }
    if (opt.isCorrect) {
      score++;
    } else {
      if (opt.errorKind === "unverified_fact") hasUnverified = true;
      else hasConfirmSolution = true;
    }
    return { stepNum: step.stepNum, selectedKey: key, isCorrect: opt.isCorrect, option: opt };
  });

  const total = steps.length;
  const passed = allAnswered && total > 0 && score / total >= 0.8;
  // flow.md 4.4：C 档两类错误都有时只取 C2 一行，不叠加
  const primaryErrorKind = passed
    ? null
    : hasUnverified
      ? "unverified_fact"
      : hasConfirmSolution
        ? "confirm_solution"
        : null;

  return { allAnswered, score, total, passed, primaryErrorKind, stepResults };
}

/** 1-02 按关结算（flow.md 4.4）：绝不逐题累加、绝不扣现金。 */
export function settlement102(opts: {
  passed: boolean;
  usedHint3: boolean;
  usedHint12OrRetry: boolean;
  primaryErrorKind: "confirm_solution" | "unverified_fact" | null;
}): { tier: "A" | "B" | "C1" | "C2" | "D"; delta: Partial<Metrics>; narrative: string } {
  if (opts.passed && opts.usedHint3) {
    return {
      tier: "D",
      delta: {},
      narrative: "借助提示 3 完成不算掌握，本关指标不变，请在变体上不用提示 3 再做一次。",
    };
  }
  if (opts.passed) {
    if (opts.usedHint12OrRetry) {
      return {
        tier: "B",
        delta: { trust: 1 },
        narrative: "乔麦发出追问，但律所已经等了一阵。（经提示或重试后掌握：信任 +1）",
      };
    }
    return {
      tier: "A",
      delta: { trust: 2 },
      narrative: "乔麦把追问发给律所；韩舟能看出哪一条还只是假设。（一次掌握：信任 +2）",
    };
  }
  if (opts.primaryErrorKind === "unverified_fact") {
    return {
      tier: "C2",
      delta: { techDebt: 2 },
      narrative: "林澄以为范围已经清楚。（本次未掌握：技术债 +2，按关基线替换结算，不叠加）",
    };
  }
  return {
    tier: "C1",
    delta: { trust: -1 },
    narrative: "得到的仍是要或不要；乔麦觉得已经问过了，催着给方案。（本次未掌握：信任 -1，按关基线替换结算，不叠加）",
  };
}

/** 1-04 按关结算（flow.md 4.4）：A 信任 +2，B 信任 +1，C2（漏日期）技术债 +1，其余不变。 */
export function settlement104(opts: {
  passed: boolean;
  usedHint3: boolean;
  usedHint12OrRetry: boolean;
  missingDate?: boolean;
}): { tier: "A" | "B" | "C" | "D"; delta: Partial<Metrics>; narrative: string } {
  if (opts.passed && opts.usedHint3) {
    return { tier: "D", delta: {}, narrative: "借助提示 3 完成不算掌握，本关指标不变。" };
  }
  if (opts.passed) {
    return opts.usedHint12OrRetry
      ? { tier: "B", delta: { trust: 1 }, narrative: "乔麦拿到名单，稍晚开始回访。（信任 +1）" }
      : { tier: "A", delta: { trust: 2 }, narrative: "乔麦：「这几家就是最近在抱怨的，我可以逐家回访。」（信任 +2）" };
  }
  if (opts.missingDate) {
    return { tier: "C", delta: { techDebt: 1 }, narrative: "苏棠：「名单里有上个月以前的工单。」（技术债 +1，按关基线替换）" };
  }
  return { tier: "C", delta: {}, narrative: "名单与题目口径还不一致，先核对标签、日期与去重后再跑一次。" };
}

/** 1-05 按关结算（flow.md 4.4）：A 士气 +2，B 士气 +1，其余不变。 */
export function settlement105(opts: {
  passed: boolean;
  usedHint3: boolean;
  usedHint12OrRetry: boolean;
}): { tier: "A" | "B" | "C" | "D"; delta: Partial<Metrics>; narrative: string } {
  if (opts.passed && opts.usedHint3) {
    return { tier: "D", delta: {}, narrative: "借助提示 3 完成不算掌握，本关指标不变。" };
  }
  if (opts.passed) {
    return opts.usedHint12OrRetry
      ? { tier: "B", delta: { morale: 1 }, narrative: "韩舟拿到排序结果，开始估范围。（士气 +1）" }
      : { tier: "A", delta: { morale: 2 }, narrative: "韩舟：「知道先按哪几家的用法估范围了。」（士气 +2）" };
  }
  return { tier: "C", delta: {}, narrative: "排序结果还不满足题目要求，检查分组、去重律师数和 ORDER BY 排序后再试。" };
}

/** 跳级 SQL 题（U1-SKIP-2 / U1-SKIP-B2）数字局限说明检查（目标 1.B.2）。 */
export function skipLimitationCoversQuestion(
  text: string,
  topic: "risk_highlight_button" | "intake_guide_button",
): string[] {
  const t = text.trim();
  const problems: string[] = [];
  const label = topic === "intake_guide_button"
    ? "所有律所都需要一个自动发接待引导的按钮"
    : "所有律所都需要一个风险词自动标红按钮";

  if (t.length < 10) {
    problems.push("数字局限说明太短，请明确回答能不能证明「" + label + "」并说明原因。");
    return problems;
  }

  const denies = /不能证明|无法证明|不足以证明|没法证明|不能说明所有|不能据此证明|不能直接证明|不能代表所有/.test(t)
    || (/不能|无法|不足以|没法|并不/.test(t) && /证明|说明|代表|推出/.test(t));
  if (!denies) {
    problems.push("没有明确回答这个结果不能证明「" + label + "」。");
  }

  const explainsScope = /这一周|一周|这段时间|时间范围|部分律所|少数律所|几家律所|两家|三家|只统计|只反映|只说明|只记录|只覆盖|只来自|只有|触发次数|发送次数|使用次数|频率|没有说明|未说明|不知道|不能反映|无法看出|为什么|具体场景|未覆盖|全体|其他律所/.test(t);
  if (!explainsScope) {
    problems.push("没有说明为什么不能证明（例如：只统计了一周内部分律所的事件次数，不能代表所有律所的真实场景或按钮需求）。");
  }

  return problems;
}

export const SELF_ASSESSMENT_NOTICE = "这是自评，尚未独立核对";

/** 构造单元 1 跳级测验（U1-SKIP 首套与套 B）判题器。 */
export function createU1SkipGrader(getSqlStatic: () => Promise<SqlJsStatic>): SkipGrader {
  return async (question: SkipQuestionDef, answer: Record<string, unknown>) => {
    if (question.type === "decision") {
      const steps = (question.steps || []) as DecisionStep[];
      const selections = (answer.selections || {}) as Record<string, string>;
      const res = gradeDecisionSteps(steps, selections);
      if (!res.allAnswered) {
        return {
          passed: false,
          reason: "还有步骤未选择，请先完成全部 5 步判断后再提交。",
          feedback: {
            wrong: "5 个判断步骤尚未全部作答。",
            why: "跳级决策题按 5 项合计得分判定（≥4/5 通过），缺答无法计分。",
            next: "把未选的步骤补全后再提交。",
          },
        };
      }
      if (res.passed) {
        return {
          passed: true,
          reason: "得分 " + res.score + "/" + res.total + "（达到 ≥80% 掌握线）。",
          feedback: {
            wrong: "得分 " + res.score + "/" + res.total + "，已达到决策题掌握线。",
            why: "能把按钮/功能诉求改写成具体场景与验收标准，并把未验证判断标成假设。",
            next: "继续完成其余题型。",
          },
        };
      }
      return {
        passed: false,
        reason: "得分 " + res.score + "/" + res.total + "（未达到 ≥4/5 掌握线）。",
        feedback: {
          wrong: "本次答对 " + res.score + "/" + res.total + " 项，未达到 ≥80% 掌握线。",
          why: "部分步骤把界面做法当成了需求、用了无法检查的主观验收词，或把未验证猜测写成了既定事实。",
          next: "复盘每一项是否落到了谁、场景、可检查完成标准以及未验证假设的核查动作，重考时将切换到同目标新题。",
        },
      };
    }

    if (question.type === "sql") {
      const SQL = await getSqlStatic();
      const userSql = String(answer.sql ?? "");
      const limitation = String(answer.limitation ?? "");
      const sqlEval = evaluateSqlItem(SQL, question as unknown as SqlItemSpec, userSql);
      const topic = (question.limitationTopic === "intake_guide_button"
        ? "intake_guide_button"
        : "risk_highlight_button") as "risk_highlight_button" | "intake_guide_button";
      const limProblems = skipLimitationCoversQuestion(limitation, topic);

      if (sqlEval.ok && limProblems.length === 0) {
        return {
          passed: true,
          reason: "SQL 样例与隐含测试行（含排序顺序）全通过，数字局限说明合格。",
          feedback: {
            wrong: "SQL 查询（含排序顺序）与数字局限说明均已达标。",
            why: "正确筛出了时间范围和事件，区分了事件次数与不同律师数，并准确界定了数字能证明的边界。",
            next: "继续完成其余题型。",
          },
        };
      }

      const reasons: string[] = [];
      if (!sqlEval.ok) reasons.push("SQL 未通过：" + sqlEval.feedback.wrong);
      if (limProblems.length > 0) reasons.push("局限说明未通过：" + limProblems.join("；"));

      return {
        passed: false,
        reason: reasons.join(" "),
        feedback: !sqlEval.ok
          ? sqlEval.feedback
          : {
              wrong: limProblems.join("；"),
              why: "跳级 SQL 题同时考察写对查询（1.F.1/1.F.2）和说明数字局限（1.B.2），两项须同时达标。",
              next: "明确写出这个统计不能证明所有律所都需要该按钮，并说明这只是一周内部分律所的事件计数。",
            },
      };
    }

    if (question.type === "writing") {
      const essay = String(answer.essay ?? "").trim();
      const rubric = (question.rubric || []) as { id: string; label: string }[];
      const scores: RubricScore[] = rubric.map((dim) => ({
        id: dim.id,
        score: Number(answer["s_" + dim.id] ?? 0),
        evidence: String(answer["e_" + dim.id] ?? ""),
      }));
      const wm = writingMastery({ essay, scores, rubricIds: rubric.map((r) => r.id) });
      const avg = scores.length ? scores.reduce((a, b) => a + b.score, 0) / scores.length : 0;
      if (wm.mastered) {
        return {
          passed: true,
          selfAssessed: true,
          reason: "量表均分 " + avg.toFixed(1) + "/5，4 个维度均已引用正文整段原文。（" + SELF_ASSESSMENT_NOTICE + "）",
          feedback: {
            wrong: "写作与自评依据已达到掌握线（均分 " + avg.toFixed(1) + "/5）。" + SELF_ASSESSMENT_NOTICE + "。",
            why: "四个维度都引用了正文整段原文，且自评均分 ≥4/5。",
            next: "继续完成其余题型。",
          },
        };
      }
      return {
        passed: false,
        selfAssessed: true,
        reason: wm.reasons.join("；") + "（" + SELF_ASSESSMENT_NOTICE + "）",
        feedback: {
          wrong: wm.reasons.join("；"),
          why: "写作跳级题要求正文已提交、量表 4 个维度都引用文中整段原文（只写「见正文」或仅前缀匹配不算）且均分 ≥4/5。（" + SELF_ASSESSMENT_NOTICE + "）",
          next: "补齐正文中对象、场景、可检查完成标准、未验证假设及验证办法，并在每个维度摘出正文里的完整原句。",
        },
      };
    }

    return { passed: false, reason: "暂不支持的题型：" + question.type };
  };
}
