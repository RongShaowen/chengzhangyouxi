import { describe, expect, it } from "vitest";
import { judgeRewrite, type RewriteFields } from "../src/engine/rewriteJudge";
import { judgeReview } from "../src/engine/reviewJudge";
import { essayCoversRequirement, writingMastery } from "../src/engine/writing";
import content from "../src/content/slice.json";

const goodA = {
  who: "接待律师",
  goal: "把案件材料按名称排好，让主办律师接着看",
  done: "抽查这类请求时，材料按约定方式排好",
};
const withSituation = (situation: string): RewriteFields => ({ ...goodA, situation });

describe("R-1 1-01 变体 A 场景允许合理补充情境", () => {
  const shouldPass = [
    "当事人交来材料、主办律师要接着看时",
    "接待律师要把当事人交来的案件材料整理好，交给主办律师接着看时",
    "当事人交来案件材料之后，主办律师要接着查看这些材料时",
    "当事人交来材料时",
    "当事人交来材料之后",
    "当事人送来案件材料时",
    "当事人提交材料后",
    "当事人交来的材料需要按名称整理时",
    "接待律师收到当事人交来的材料，主办律师要接着看时",
  ];
  for (const s of shouldPass) {
    it(`retry and review pass situation 「${s}」`, () => {
      expect(judgeRewrite("1-01-A", withSituation(s)).ok).toBe(true);
      expect(judgeReview("1-01-A", withSituation(s)).ok).toBe(true);
    });
  }

  const shouldFail = [
    "当事人交来材料",
    "当事人交来案件材料",
    "接待律师，当事人交来材料",
    "当事人送来材料",
    "当事人交来材料，主办律师要接着看",
    "整理案件材料",
    "一下",
    "案件材料的时候",
    "时当事人交来材料",
    "的时候当事人交来材料",
    "案件材料的时候测试",
    "案件材料的时候当事人交来",
    "今天天气不错当事人交来材料时",
    "当事人交来材料时今天天气不错",
    "当事人交来材料时测试",
    "当事人交来材料哈哈哈时",
    "当事人交来材料啊啊啊时",
    "当事人交来材料一下时",
    "当事人交来材料时下雨了",
    "当事人交来材料abc时",
    "当事人交来材料123时",
    "当事人交来材料，随便写点别的东西时",
    "要把上周咨询记录交给主办律师核对时",
  ];
  for (const s of shouldFail) {
    it(`retry and review still reject situation 「${s}」`, () => {
      expect(judgeRewrite("1-01-A", withSituation(s)).ok).toBe(false);
      expect(judgeReview("1-01-A", withSituation(s)).ok).toBe(false);
    });
  }

  it("a full scene sentence does not rescue keyword goal or done", () => {
    const s = "当事人交来材料、主办律师要接着看时";
    expect(judgeRewrite("1-01-A", { who: "接待律师", situation: s, goal: "整理案件材料", done: goodA.done }).ok).toBe(false);
    expect(judgeRewrite("1-01-A", { who: "接待律师", situation: s, goal: goodA.goal, done: "排好材料一下" }).ok).toBe(false);
  });

  it("variant B situation boundary is unchanged", () => {
    const b = { who: "接待律师", goal: "回看这位当事人上次问过什么", done: "抽查时能打开此前的历史回复" };
    expect(judgeRewrite("1-01-B", { ...b, situation: "接待律师在外面用手机时" }).ok).toBe(true);
    expect(judgeRewrite("1-01-B", { ...b, situation: "在外面接待情况下" }).ok).toBe(false);
    expect(judgeRewrite("1-01-B", { ...b, situation: "手机历史的时候" }).ok).toBe(false);
  });
});

describe("R-2 1-01 正题 placeholder 不给答案", () => {
  const fields = (content.levels as any)["1-01"].rewrite.fields as { id: string; placeholder: string }[];
  const oldAnswers = ["律所接待律师", "上周咨询记录", "约定范围内", "收费说明", "例如"];

  it("placeholders are neutral format hints", () => {
    expect(fields.map((f) => f.id)).toEqual(["who", "situation", "goal", "done"]);
    for (const f of fields) {
      for (const bad of oldAnswers) expect(f.placeholder).not.toContain(bad);
    }
  });

  it("copying the four placeholders verbatim does not pass", () => {
    const copied = Object.fromEntries(fields.map((f) => [f.id, f.placeholder])) as RewriteFields;
    expect(judgeRewrite("main", copied).ok).toBe(false);
    const stripped = Object.fromEntries(
      fields.map((f) => [f.id, f.placeholder.replace(/^例如[:：]\s*/, "")]),
    ) as RewriteFields;
    expect(judgeRewrite("main", stripped).ok).toBe(false);
  });

  it("a real qualified main rewrite still passes", () => {
    expect(
      judgeRewrite("main", {
        who: "接待律师",
        situation: "接待律师要把咨询记录导出来，交给主办律师核对",
        goal: "拿到约定范围内的咨询记录，而不是另一段收费说明",
        done: "抽查这类导出请求时，接待律师能拿到约定范围内的咨询记录",
      }).ok,
    ).toBe(true);
  });
});

describe("R-4 1-06 变体 B 缺少接上前次内容时提示更具体", () => {
  const tailB =
    "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
  const ids = ["audience", "done", "hypothesis", "no_fact"];
  const mastery = (essay: string) =>
    writingMastery({
      essay,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: essay.slice(0, 24) })),
      contentProblems: essayCoversRequirement(essay, "followup"),
    }).mastered;

  const missingConnection = [
    "当事人重复追问。接待律师要回复。",
    "当事人重复追问。接待律师要说明。",
    "当事人重复追问，接待律师要说明。",
    "当事人重复追问；接待律师要回复。",
    "接待律师要说明。当事人重复追问。",
    "当事人重复追问。接待律师要得到回复。",
    "当事人重复追问。接待律师要给出说明。",
    "当事人重复追问/接待律师/要说明。",
  ];
  for (const head of missingConnection) {
    it(`「${head}」仍未掌握，并提示缺少接上前次内容`, () => {
      const problems = essayCoversRequirement(head + tailB, "followup");
      expect(problems.join("")).toContain("还缺少「回复或说明要接上前次内容」");
      expect(problems).not.toContain("作文没有写出谁和场景");
      expect(mastery(head + tailB)).toBe(false);
    });
  }

  const otherIncomplete = [
    "当事人重复追问。接待律师在当事人。",
    "当事人重复追问，接待律师在当事人。",
    "当事人重复追问。接待律师面对当事人。",
    "当事人重复追问。接待律师。",
    "接待律师要重复追问当事人。",
  ];
  for (const head of otherIncomplete) {
    it(`「${head}」仍未掌握，仍提示没有写出谁和场景`, () => {
      expect(essayCoversRequirement(head + tailB, "followup")).toContain("作文没有写出谁和场景");
      expect(mastery(head + tailB)).toBe(false);
    });
  }

  const goods = [
    "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。",
    "同一位当事人重复追问同一件事时，接待律师要得到接上前面说明的回复。",
    "当事人重复追问。接待律师要得到接上前次内容的说明。",
    "接待律师面对当事人重复追问时，要得到接上前次内容的说明。",
  ];
  for (const head of goods) {
    it(`合格句「${head}」仍掌握`, () => {
      expect(essayCoversRequirement(head + tailB, "followup")).toEqual([]);
      expect(mastery(head + tailB)).toBe(true);
    });
  }
});
