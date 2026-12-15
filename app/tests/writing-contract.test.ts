import { describe, expect, it } from "vitest";
import {
  ESSAY_RULES,
  LIMITATION_RULES,
  WRITING_RULES,
  essayCoversRequirement,
  essayRuleViolations,
  limitationCoversQuestion,
  limitationRuleViolations,
  writingMastery,
  type EssayTopic,
  type LimitationTopic,
} from "../src/engine/writing";

/**
 * 判定契约的反例表。
 *
 * 每条反例登记：题面（kind/topic）、输入文本、应触发的判定项 id。
 * 约定：
 * - violated 为空 = 应通过；非空 = 应拒绝，且必须精确等于实际触发的判定项。
 * - 表里出现的 ruleId 必须都在 WRITING_RULES 中；WRITING_RULES 里的每一项也必须在拒绝行里至少出现一次。
 *   新增一条判定要求时，先在这里加反例行，再改词表/判定项，不允许只往判定里塞「某句不算」的名单。
 */

type LimitationCase = {
  id: string;
  topic: LimitationTopic;
  text: string;
  violated: string[];
  why: string;
};

type EssayCase = {
  id: string;
  topic: EssayTopic;
  text: string;
  violated: string[];
  why: string;
};

const LIMITATION_CASES: LimitationCase[] = [
  {
    id: "L1",
    topic: "export_button",
    text: "",
    violated: ["limitation.answers_claim", "limitation.explains_limit"],
    why: "空文本既没回答能不能证明，也没说明限制",
  },
  {
    id: "L2",
    topic: "export_button",
    text: "今天天气不错",
    violated: ["limitation.answers_claim", "limitation.explains_limit"],
    why: "无关文本不是局限说明",
  },
  {
    id: "L3",
    topic: "export_button",
    text: "不能证明所有律所都要按钮，今天天气不错",
    violated: ["limitation.explains_limit"],
    why: "回答了能不能证明，但没写出结果本身为什么不能这样证明",
  },
  {
    id: "L4",
    topic: "export_button",
    text: "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    violated: [],
    why: "回答 + 样本范围原因，合格",
  },
  {
    id: "L5",
    topic: "export_button",
    text: "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
    violated: [],
    why: "课程合格样例：回答 + 范围 + 目的缺失",
  },
  {
    id: "L6",
    topic: "download_button",
    text: "不能证明所有律所都要下载案件材料的按钮。",
    violated: ["limitation.explains_limit"],
    why: "只回答不能证明下载按钮，没有给结果本身的限制原因",
  },
  {
    id: "L7",
    topic: "export_button",
    text: "不能证明所有律所都要按钮，没有说明律所要做什么，因为三行只来自两家律所",
    violated: [],
    why: "目的分句写完整后仍算说明限制",
  },
  {
    id: "L8",
    topic: "export_button",
    text: "今天天气不错。不能证明所有律所都要按钮，因为三行只来自两家律所。",
    violated: ["limitation.explains_limit"],
    why: "原因分句前面夹了无关分句，不算在说明限制",
  },
  {
    id: "L9",
    topic: "export_button",
    text: "不能证明所有律所都要按钮，这只说明这一周有点击导出咨询记录的事件",
    violated: [],
    why: "说出结果只覆盖一段时间，合格",
  },
  {
    id: "L10",
    topic: "download_button",
    text: "不能。这只说明这一周有点击下载案件材料的事件。这三行来自 f2、f4 两家律所，而且没有说明提出下载的律所要拿案件材料做什么。",
    violated: [],
    why: "下载变体的课程合格样例",
  },
  {
    id: "L11",
    topic: "export_button",
    text: "不能证明按钮，今天天气不错，只来自律所",
    violated: ["limitation.explains_limit"],
    why: "只把题目词和范围词排在一起，没有说明结果本身",
  },
];

const TAIL_A =
  "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
const TAIL_B =
  "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";

const EXPORT_GOOD =
  "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。";
const PROGRESS_GOOD =
  "接待律师在当事人询问委托进度时，要用助手查出这份委托现在的进度再告诉当事人。抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
const FOLLOWUP_GOOD =
  "接待律师面对同一位当事人重复追问同一件事时，要得到接上前次内容的说明。抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";

const ESSAY_CASES: EssayCase[] = [
  {
    id: "E1",
    topic: "export",
    text: EXPORT_GOOD,
    violated: [],
    why: "正题合格样例",
  },
  {
    id: "E2",
    topic: "export",
    text: "随便写一句测试。",
    violated: ["essay.scene", "essay.checkable", "essay.assumption", "essay.verify"],
    why: "四项要求都没写",
  },
  {
    id: "E3",
    topic: "export",
    text: "接待律师时完成标准假设验证",
    violated: ["essay.scene", "essay.checkable", "essay.assumption", "essay.verify"],
    why: "只把要求里的词排在一起，不是句子",
  },
  {
    id: "E4",
    topic: "export",
    text: "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果",
    violated: ["essay.verify"],
    why: "验证办法夹进与题目无关的词，不算写出验证办法",
  },
  {
    id: "E5",
    topic: "export",
    text: "接待律师 咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
    violated: ["essay.scene"],
    why: "只列出题目词，没写出谁在什么情况下要完成什么",
  },
  {
    id: "E6",
    topic: "export",
    text: "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。验证办法是看失败会话检索结果。",
    violated: ["essay.assumption"],
    why: "少了未验证的假设",
  },
  {
    id: "P1",
    topic: "progress",
    text: PROGRESS_GOOD,
    violated: [],
    why: "委托进度变体合格样例",
  },
  {
    id: "P2",
    topic: "progress",
    text: "接待律师 委托进度。抽查进度。假设检索没有取到进度。验证办法查看检索结果",
    violated: ["essay.scene", "essay.checkable"],
    why: "只排题目词，场景和完成标准都没写完整",
  },
  {
    id: "P3",
    topic: "progress",
    text: EXPORT_GOOD,
    violated: ["essay.copy_guard"],
    why: "照搬正题的导出咨询记录，没有对上委托进度诉求",
  },
  {
    id: "F1",
    topic: "followup",
    text: FOLLOWUP_GOOD,
    violated: [],
    why: "重复追问变体合格样例",
  },
  {
    id: "F2",
    topic: "followup",
    text: "同一位当事人重复追问同一件事时，接待律师要得到接上前面说明的回复。抽查一组重复追问，回复指出此前。假设回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。",
    violated: ["essay.checkable"],
    why: "完成标准停在「此前」，没有写出指出什么",
  },
  {
    id: "F3",
    topic: "followup",
    text: "接待律师要重复追问。抽查重复追问回复指出此前。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文",
    violated: ["essay.scene", "essay.checkable"],
    why: "接待律师重复追问不是当事人在重复追问，场景不成立",
  },
  {
    id: "F4",
    topic: "followup",
    text: EXPORT_GOOD,
    violated: ["essay.copy_guard"],
    why: "照搬正题，没有对上重复追问诉求",
  },
  {
    id: "F5",
    topic: "followup",
    text: "当事人重复追问。接待律师在当事人。" + TAIL_B,
    violated: ["essay.scene"],
    why: "当事人重复追问和接待律师分句分在两处，只写「接待律师在当事人」不算场景",
  },
];

describe("写作判定契约：反例表", () => {
  for (const c of LIMITATION_CASES) {
    it(`${c.id} 局限说明 ${c.topic}：${c.why}`, () => {
      const violations = limitationRuleViolations(c.text, { topic: c.topic });
      expect(violations.map((v) => v.ruleId)).toEqual(c.violated);
      expect(limitationCoversQuestion(c.text, { topic: c.topic })).toEqual(violations.map((v) => v.problem));
      const mastery = writingMastery({
        essay: c.text,
        rubricIds: ["cannot_prove", "scope"],
        scores: ["cannot_prove", "scope"].map((id) => ({ id, score: 4, evidence: c.text })),
        contentProblems: limitationCoversQuestion(c.text, { topic: c.topic }),
      });
      expect(mastery.mastered).toBe(c.violated.length === 0);
    });
  }

  for (const c of ESSAY_CASES) {
    it(`${c.id} 作文 ${c.topic}：${c.why}`, () => {
      const violations = essayRuleViolations(c.text, c.topic);
      expect(violations.map((v) => v.ruleId)).toEqual(c.violated);
      expect(essayCoversRequirement(c.text, c.topic)).toEqual(violations.map((v) => v.problem));
      const mastery = writingMastery({
        essay: c.text,
        rubricIds: ["audience", "done", "hypothesis", "no_fact"],
        scores: ["audience", "done", "hypothesis", "no_fact"].map((id) => ({ id, score: 4, evidence: c.text })),
        contentProblems: essayCoversRequirement(c.text, c.topic),
      });
      expect(mastery.mastered).toBe(c.violated.length === 0);
    });
  }
});

describe("写作判定契约：判定项清单", () => {
  it("每条判定项都有反例，且反例只引用已登记的判定项", () => {
    const known = new Set(WRITING_RULES.map((r) => r.id));
    expect(new Set(WRITING_RULES.map((r) => r.id)).size).toBe(WRITING_RULES.length);
    for (const rule of [...LIMITATION_RULES, ...ESSAY_RULES]) expect(rule.label.length).toBeGreaterThan(0);

    const covered = new Set([
      ...LIMITATION_CASES.flatMap((c) => c.violated),
      ...ESSAY_CASES.flatMap((c) => c.violated),
    ]);
    for (const id of covered) expect(known.has(id)).toBe(true);
    for (const rule of WRITING_RULES) {
      expect(covered.has(rule.id), `判定项 ${rule.id} 缺少拒绝反例`).toBe(true);
    }
  });

  it("每个题目至少有一条全通过反例", () => {
    for (const topic of ["export_button", "download_button"] as LimitationTopic[]) {
      expect(LIMITATION_CASES.some((c) => c.topic === topic && c.violated.length === 0)).toBe(true);
    }
    for (const topic of ["export", "progress", "followup"] as EssayTopic[]) {
      expect(ESSAY_CASES.some((c) => c.topic === topic && c.violated.length === 0)).toBe(true);
    }
  });
});

describe("写作判定契约：场景分句矩阵", () => {
  const SCENE_SEPARATORS = ["，", "、", "；", "。", " ", "/", "—", "（", "）", "和", "以及", "的", "："];

  for (const sep of SCENE_SEPARATORS) {
    it(`「${sep}」把当事人重复追问、接待律师、要得到说明拆开不算场景`, () => {
      const head = ["当事人重复追问", "接待律师", "要得到说明"].join(sep) + "。" + TAIL_B;
      expect(essayRuleViolations(head, "followup").map((v) => v.ruleId)).toContain("essay.scene");
    });
  }

  for (const sep of SCENE_SEPARATORS) {
    it(`「${sep}」把委托进度询问、接待律师、查出进度拆开不算场景`, () => {
      const head = ["当事人询问委托进度", "接待律师", "要用助手查出进度"].join(sep) + "。" + TAIL_A;
      expect(essayRuleViolations(head, "progress").map((v) => v.ruleId)).toContain("essay.scene");
    });
  }

  const followupSceneOk = [
    FOLLOWUP_GOOD,
    "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + TAIL_B,
    "当事人重复追问和接待律师要得到接上前次内容的说明。" + TAIL_B,
    "当事人重复追问。接待律师要得到接上前次内容的说明。" + TAIL_B,
    "当事人重复追问；接待律师要得到接上前次内容的说明。" + TAIL_B,
    "接待律师要得到接上前次内容的说明。当事人重复追问。" + TAIL_B,
    "接待律师面对当事人重复追问时，要得到接上前次内容的说明。" + TAIL_B,
  ];
  for (const text of followupSceneOk) {
    it(`合格重复追问场景：${text.slice(0, 18)}`, () => {
      expect(essayRuleViolations(text, "followup").map((v) => v.ruleId)).not.toContain("essay.scene");
    });
  }

  const progressSceneOk = [
    PROGRESS_GOOD,
    "接待律师和助理要用助手查出这份委托现在的进度。" + TAIL_A,
    "接待律师在当事人询问委托进度时。" + TAIL_A,
    "当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。" + TAIL_A,
  ];
  for (const text of progressSceneOk) {
    it(`合格委托进度场景：${text.slice(0, 18)}`, () => {
      expect(essayRuleViolations(text, "progress").map((v) => v.ruleId)).not.toContain("essay.scene");
    });
  }

  it("正题场景也要写出谁和场景，只排题目词不算", () => {
    expect(essayRuleViolations(EXPORT_GOOD, "export").map((v) => v.ruleId)).not.toContain("essay.scene");
    expect(
      essayRuleViolations("接待律师 咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果", "export").map((v) => v.ruleId),
    ).toContain("essay.scene");
  });
});
