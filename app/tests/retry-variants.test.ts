import { describe, expect, it } from "vitest";
import {
  pickRetryVariant,
  pickRetryVariantId,
  startRetryVariant,
  startLevelRetry,
  VARIANTS_101,
  VARIANTS_103,
  VARIANTS_106,
  VARIANTS_112,
} from "../src/engine/retry";
import { emptyHintState } from "../src/types";
import {
  limitationCoversQuestion,
  essayCoversRequirement,
  writingMastery,
} from "../src/engine/writing";
import content from "../src/content/slice.json";
import {
  getSql,
  createEventsDb,
  runQuery,
  resultsMatch,
} from "../src/engine/sqlJudge";
import { expectedOrganize, organizeMatches } from "../src/engine/pythonJudge";
import { spawnSync } from "node:child_process";

function runPy(setup: string, fnCode: string, call: string): { ok: boolean; result?: unknown; error?: string } {
  const code =
    setup +
    "\n" +
    fnCode +
    "\nresult = " +
    call +
    "\nimport json\nprint('__QL__' + json.dumps(result, ensure_ascii=False))\n";
  const res = spawnSync("python3", ["-c", code], { encoding: "utf-8" });
  if (res.status !== 0) {
    return { ok: false, error: (res.stderr || res.stdout || "").trim() };
  }
  const line = res.stdout.split("\n").find((l) => l.startsWith("__QL__"));
  if (!line) return { ok: false, error: "no result line" };
  return { ok: true, result: JSON.parse(line.slice("__QL__".length)) };
}

describe("retry variant picking for 1-03/1-06/1-12", () => {
  it("keeps 1-01 pick rules", () => {
    expect(pickRetryVariant(["1-01-A"])).toBe("1-01-B");
    expect(pickRetryVariant(["1-01-B"])).toBe("1-01-A");
    expect(pickRetryVariant(["1-01-A", "1-01-B", "1-01-A"])).toBe("1-01-B");
  });

  it("prefers unused variants then the older last-used one", () => {
    expect(pickRetryVariantId(VARIANTS_103, ["1-03-A"])).toBe("1-03-B");
    expect(pickRetryVariantId(VARIANTS_103, ["1-03-B"])).toBe("1-03-A");
    expect(pickRetryVariantId(VARIANTS_103, ["1-03-A", "1-03-B", "1-03-A"])).toBe("1-03-B");
    expect(pickRetryVariantId(VARIANTS_106, ["1-06-B", "1-06-A", "1-06-B"])).toBe("1-06-A");
    expect(pickRetryVariantId(VARIANTS_112, ["1-12-A", "1-12-B"])).toBe("1-12-A");
  });

  it("startLevelRetry resets hints and records used", () => {
    const first = startLevelRetry(VARIANTS_103, undefined, () => 0);
    expect(VARIANTS_103).toContain(first.current as any);
    expect(first.hints.usedHint3).toBe(false);
    expect(first.hints.submissions).toBe(0);
    expect(first.used).toEqual([first.current]);

    const withHint3 = {
      ...first,
      hints: { ...emptyHintState(), usedHint3: true, submissions: 3, unlockedLevel: 3 as const, highestViewed: 3 as const },
    };
    const second = startLevelRetry(VARIANTS_103, withHint3, () => 0.9);
    expect(second.hints.usedHint3).toBe(false);
    expect(second.used).toHaveLength(2);
    expect(second.current).not.toBe(first.current);
  });

  it("slice content has two variants each and main level is unchanged for first entry", () => {
    const l03 = (content.levels as any)["1-03"];
    const l06 = (content.levels as any)["1-06"];
    const l12 = (content.levels as any)["1-12"];
    expect(l03.retryVariants.map((v: any) => v.id)).toEqual(["1-03-A", "1-03-B"]);
    expect(l06.retryVariants.map((v: any) => v.id)).toEqual(["1-06-A", "1-06-B"]);
    expect(l12.retryVariants.map((v: any) => v.id)).toEqual(["1-12-A", "1-12-B"]);
    expect(l03.prompt).toContain("2026-03-02");
    expect(l03.prompt).toContain("export_consult");
    expect(l06.essayTopic).toBeUndefined();
    expect(l06.retryVariants[0].essayTopic).toBe("progress");
    expect(l06.retryVariants[1].essayTopic).toBe("followup");
  });
});

describe("1-03 retry variants: SQL + limitation", () => {
  const limRubric = ["cannot_prove", "scope"];

  async function expectSql(variant: any, sql: string, shouldPass: boolean) {
    const SQL = await getSql();
    const cols = variant.schema.columns.map((c: any) => c.name);
    const db = createEventsDb(SQL, cols, variant.schema.rows);
    const res = runQuery(db, sql);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(resultsMatch(res.result, variant.expectedRows, variant.expectedColumns)).toBe(shouldPass);
    }
  }

  function limMastery(text: string, topic: "export_button" | "download_button") {
    return writingMastery({
      essay: text,
      rubricIds: limRubric,
      scores: limRubric.map((id) => ({ id, score: 4, evidence: text })),
      contentProblems: limitationCoversQuestion(text, { topic }),
    });
  }

  it("variant A reference passes; typical wrong SQL rejected; good limitation masters", async () => {
    const v = (content.levels as any)["1-03"].retryVariants[0];
    await expectSql(v, v.referenceSql, true);
    for (const w of v.wrongSql) await expectSql(v, w, false);
    const good = limMastery(v.limitation.sampleGood, "export_button");
    expect(good.mastered).toBe(true);
  });

  it("variant B reference passes; export_consult wrong rejected; download limitation masters", async () => {
    const v = (content.levels as any)["1-03"].retryVariants[1];
    await expectSql(v, v.referenceSql, true);
    for (const w of v.wrongSql) await expectSql(v, w, false);
    const good = limMastery(v.limitation.sampleGood, "download_button");
    expect(good.mastered).toBe(true);
  });

  it("variant B rejects export-button-only limitation that ignores download claim support", () => {
    // 只说导出、不说下载范围/行数时，对 download_button 主题不能算说明限制
    const bad = limMastery(
      "不能证明所有律所都要下载案件材料的按钮。",
      "download_button",
    );
    expect(bad.mastered).toBe(false);
  });

  it("main purpose-stuffing still rejected; good purpose clauses still accepted", () => {
    const stuffed =
      "不能证明所有律所都要按钮，没有说明结果律所要做什么天气，因为三行只来自两家律所";
    expect(limitationCoversQuestion(stuffed).length).toBeGreaterThan(0);
    expect(
      limitationCoversQuestion(
        "不能证明所有律所都要按钮，没有说明律所要做什么，因为三行只来自两家律所",
      ).length,
    ).toBe(0);
    expect(
      limitationCoversQuestion(
        "不能证明所有律所都要按钮，没有说明提出按钮的律所要拿导出结果做什么，因为三行只来自两家律所",
      ).length,
    ).toBe(0);
  });
});

describe("1-06 retry variants: writing same mastery line", () => {
  const ids = ["audience", "done", "hypothesis", "no_fact"];
  const exportGood =
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。";
  const progressGood =
    "接待律师在当事人询问委托进度时，要用助手查出这份委托现在的进度再告诉当事人。抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
  const followupGood =
    "接待律师面对同一位当事人重复追问同一件事时，要得到接上前次内容的说明。抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";

  function essayMastery(text: string, topic: "export" | "progress" | "followup") {
    return writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: text.slice(0, 24) })),
      contentProblems: essayCoversRequirement(text, topic),
    });
  }

  it("progress variant accepts its sample and rejects export copy", () => {
    expect(essayCoversRequirement(progressGood, "progress")).toEqual([]);
    expect(essayCoversRequirement(exportGood, "progress").length).toBeGreaterThan(0);
    // evidence must be in essay — use excerpts from progressGood
    const r = writingMastery({
      essay: progressGood,
      rubricIds: ids,
      scores: [
        { id: "audience", score: 4, evidence: "接待律师在当事人询问委托进度时" },
        { id: "done", score: 4, evidence: "抽查一组进度询问，回复给出该委托当前的进度" },
        { id: "hypothesis", score: 4, evidence: "检索没有取到这份委托的进度记录" },
        { id: "no_fact", score: 4, evidence: "查看这些失败会话的检索结果" },
      ],
      contentProblems: essayCoversRequirement(progressGood, "progress"),
    });
    expect(r.mastered).toBe(true);
  });

  it("followup variant accepts its sample and rejects export copy", () => {
    expect(essayCoversRequirement(followupGood, "followup")).toEqual([]);
    expect(essayCoversRequirement(exportGood, "followup").length).toBeGreaterThan(0);
    const r = writingMastery({
      essay: followupGood,
      rubricIds: ids,
      scores: [
        { id: "audience", score: 4, evidence: "同一位当事人重复追问同一件事" },
        { id: "done", score: 4, evidence: "抽查一组重复追问，回复指出此前已说明的内容" },
        { id: "hypothesis", score: 4, evidence: "回复没有带上这次对话前面的内容" },
        { id: "no_fact", score: 4, evidence: "查看这些重复追问的会话" },
      ],
      contentProblems: essayCoversRequirement(followupGood, "followup"),
    });
    expect(r.mastered).toBe(true);
  });

  it("main export essay path still masters; weather verify still fails", () => {
    expect(essayCoversRequirement(exportGood)).toEqual([]);
    expect(
      essayCoversRequirement(
        "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果",
      ).length,
    ).toBeGreaterThan(0);
    expect(
      essayCoversRequirement(
        "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
      ).length,
    ).toBe(0);
    // 正题关键词堆叠仍不能掌握
    expect(
      essayCoversRequirement(
        "接待律师 咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
      ).length,
    ).toBeGreaterThan(0);
  });

  it("progress/followup keyword stacks and weather verify cannot master (same line as main)", () => {
    const progressStack =
      "接待律师 委托进度。抽查进度。假设检索没有取到进度。验证办法查看检索结果";
    const progressWeather =
      "接待律师在委托进度。抽查一组进度。假设检索没有取到进度记录。验证办法查看天气不错检索结果";
    const followupStack =
      "接待律师 重复追问。抽查重复追问。假设回复没有带上前文。验证办法查看重复追问的会话";
    const followupWeather =
      "接待律师 重复追问。抽查重复追问。假设回复没有带上前文。验证办法查看天气不错重复追问的会话";

    expect(essayCoversRequirement(progressStack, "progress").length).toBeGreaterThan(0);
    expect(essayMastery(progressStack, "progress").mastered).toBe(false);

    expect(essayCoversRequirement(progressWeather, "progress").length).toBeGreaterThan(0);
    expect(essayMastery(progressWeather, "progress").mastered).toBe(false);

    expect(essayCoversRequirement(followupStack, "followup").length).toBeGreaterThan(0);
    expect(essayMastery(followupStack, "followup").mastered).toBe(false);

    expect(essayCoversRequirement(followupWeather, "followup").length).toBeGreaterThan(0);
    expect(essayMastery(followupWeather, "followup").mastered).toBe(false);

    // 合格变体样例仍能掌握
    expect(essayMastery(progressGood, "progress").mastered).toBe(true);
    expect(essayMastery(followupGood, "followup").mastered).toBe(true);
  });

  it("followup scene needs party repeating; done criteria need named content", () => {
    const b1 =
      "接待律师要重复追问。抽查重复追问回复指出此前。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文";
    const b2 =
      "接待律师想重复追问。抽查一组重复追问，回复指出此前已说明。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const b3 =
      "接待律师在重复追问。抽查重复追问，回复指出此前。假设回复没有带上前文。验证办法查看重复追问的会话是否用到前文";
    const b4 =
      "同一位当事人重复追问同一件事时，接待律师要得到接上前面说明的回复。抽查一组重复追问，回复指出此前。假设回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const a5 =
      "接待律师在当事人询问委托进度时，要用助手查出这份委托现在的进度再告诉当事人。抽查进度询问回复给出。假设检索没有取到进度记录。验证办法是看检索结果。";

    expect(essayCoversRequirement(b1, "followup")).toContain("作文没有写出谁和场景");
    expect(essayMastery(b1, "followup").mastered).toBe(false);

    expect(essayCoversRequirement(b2, "followup")).toContain("作文没有写出谁和场景");
    expect(essayMastery(b2, "followup").mastered).toBe(false);

    expect(essayCoversRequirement(b3, "followup")).toContain("作文没有写出谁和场景");
    expect(essayMastery(b3, "followup").mastered).toBe(false);

    // B4 场景写出了当事人重复追问，但完成标准截到「此前」
    expect(essayCoversRequirement(b4, "followup")).toContain("作文没有写出可检查的完成标准");
    expect(essayCoversRequirement(b4, "followup")).not.toContain("作文没有写出谁和场景");
    expect(essayMastery(b4, "followup").mastered).toBe(false);

    // A5 场景合格，但「回复给出」没有给出的内容
    expect(essayCoversRequirement(a5, "progress")).toContain("作文没有写出可检查的完成标准");
    expect(essayCoversRequirement(a5, "progress")).not.toContain("作文没有写出谁和场景");
    expect(essayMastery(a5, "progress").mastered).toBe(false);

    expect(essayMastery(progressGood, "progress").mastered).toBe(true);
    expect(essayMastery(followupGood, "followup").mastered).toBe(true);
  });

  it("scene must write who and situation in one place; not borrow 抽查 words", () => {
    const span1 =
      "当事人重复追问。接待律师。抽查重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文";
    const span2 =
      "接待律师 重复追问。当事人重复追问。抽查重复追问。回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文";
    const span3 =
      "当事人。接待律师。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const span4 =
      "接待律师要重复追问当事人。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const span5 =
      "当事人询问委托进度。接待律师。抽查一组进度询问，回复给出该委托当前的进度。假设检索没有取到进度记录。验证办法是看检索结果。";
    // 不依赖「同一位」：已写出情况和接待律师要得到什么
    const followupNo同一位 =
      "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";

    for (const essay of [span1, span2, span3, span4]) {
      expect(essayCoversRequirement(essay, "followup")).toContain("作文没有写出谁和场景");
      expect(essayMastery(essay, "followup").mastered).toBe(false);
    }
    expect(essayCoversRequirement(span5, "progress")).toContain("作文没有写出谁和场景");
    expect(essayMastery(span5, "progress").mastered).toBe(false);

    expect(essayCoversRequirement(followupNo同一位, "followup")).toEqual([]);
    expect(essayMastery(followupNo同一位, "followup").mastered).toBe(true);
    expect(essayMastery(progressGood, "progress").mastered).toBe(true);
    expect(essayMastery(followupGood, "followup").mastered).toBe(true);
  });

  it("progress scene cannot join a standalone 接待律师 with another sentence; 助手 alone is not an action", () => {
    const tailA =
      "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
    const leaks = [
      "当事人询问委托进度。接待律师。要用助手。",
      "当事人询问委托进度。接待律师。要用得到。",
      "当事人询问委托进度。接待律师。想告诉。",
      "当事人询问委托进度。接待律师。要用查。",
      "接待律师。要用助手查出进度。",
      "当事人询问委托进度。接待律师。要用助手查出这份委托现在的进度。",
    ];
    for (const head of leaks) {
      expect(essayCoversRequirement(head + tailA, "progress")).toContain("作文没有写出谁和场景");
      expect(essayMastery(head + tailA, "progress").mastered).toBe(false);
    }
    const goods = [
      progressGood,
      "当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师在当事人询问委托进度时。" + tailA,
    ];
    for (const essay of goods) {
      expect(essayCoversRequirement(essay, "progress")).toEqual([]);
      expect(essayMastery(essay, "progress").mastered).toBe(true);
    }
    // 变体 B：本次第 1 至第 4 句继续不能掌握；无「同一位」合格句与 followupGood 继续掌握
    const tailB =
      "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const bLeaks = [
      "当事人重复追问。接待律师。抽查重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文",
      "接待律师 重复追问。当事人重复追问。抽查重复追问。回复指出此前已说明的内容。假设回复没有带上前文。验证办法查看重复追问的会话有没有用到前文",
      "当事人。接待律师。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。",
      "接待律师要重复追问当事人。抽查一组重复追问，回复指出此前已说明的内容。假设回复没有带上前文。验证办法是查看这些重复追问的会话，看回复有没有用到前文。",
    ];
    for (const essay of bLeaks) expect(essayMastery(essay, "followup").mastered).toBe(false);
    expect(
      essayCoversRequirement(
        "当事人询问委托进度。接待律师。抽查一组进度询问，回复给出该委托当前的进度。假设检索没有取到进度记录。验证办法是看检索结果。",
        "progress",
      ),
    ).toContain("作文没有写出谁和场景");
    expect(essayMastery("当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB, "followup").mastered).toBe(true);
    expect(essayMastery(followupGood, "followup").mastered).toBe(true);
  });
  it("scene matching does not cross ； ; 、 ： : to join listed fragments", () => {
    const tailA =
      "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
    const tailB =
      "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const aListed = [
      "当事人询问委托进度；接待律师；要用助手查出进度。",
      "当事人询问委托进度、接待律师、要用助手查出进度。",
      "当事人询问委托进度：接待律师：要用助手查出进度。",
      "当事人询问委托进度; 接待律师; 要用助手查出进度.",
      "当事人询问委托进度: 接待律师: 要用助手查出进度.",
      "当事人询问委托进度. 接待律师. 要用助手查出进度.",
    ];
    for (const head of aListed) {
      expect(essayCoversRequirement(head + tailA, "progress")).toContain("作文没有写出谁和场景");
      expect(essayMastery(head + tailA, "progress").mastered).toBe(false);
    }
    for (const head of [
      "当事人重复追问；接待律师；要得到说明。",
      "当事人重复追问、接待律师、要得到说明。",
      "当事人重复追问：接待律师：要得到说明。",
    ]) {
      expect(essayCoversRequirement(head + tailB, "followup")).toContain("场景里已写出当事人重复追问和接待律师，但还缺少「回复或说明要接上前次内容」：请写明接待律师要得到或给出接上前次内容的说明或回复，例如「当事人重复追问时，接待律师要得到接上前次内容的说明」"); // R-4：已写出当事人重复追问和接待律师要得到说明，只缺接上前次内容，改用更具体的提示；仍未掌握
      expect(essayMastery(head + tailB, "followup").mastered).toBe(false);
    }
    for (const essay of [
      progressGood,
      "当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师在当事人询问委托进度时。" + tailA,
    ]) {
      expect(essayCoversRequirement(essay, "progress")).toEqual([]);
      expect(essayMastery(essay, "progress").mastered).toBe(true);
    }
    for (const essay of [
      followupGood,
      "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问。接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问；接待律师要得到接上前次内容的说明。" + tailB,
    ]) {
      expect(essayCoversRequirement(essay, "followup")).toEqual([]);
      expect(essayMastery(essay, "followup").mastered).toBe(true);
    }
    expect(essayCoversRequirement(exportGood, "progress").length).toBeGreaterThan(0);
    expect(essayCoversRequirement(exportGood, "followup").length).toBeGreaterThan(0);
    expect(essayMastery(exportGood, "export").mastered).toBe(true);
  });
  it("scene is judged by clause; comma, space, slash lists cannot master", () => {
    const tailA =
      "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
    const tailB =
      "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    for (const head of [
      "当事人询问委托进度，接待律师，要用助手查出进度。",
      "当事人询问委托进度 接待律师 要用助手查出进度。",
      "当事人询问委托进度/接待律师/要用助手查出进度。",
    ]) {
      expect(essayCoversRequirement(head + tailA, "progress")).toContain("作文没有写出谁和场景");
      expect(essayMastery(head + tailA, "progress").mastered).toBe(false);
    }
    expect(essayCoversRequirement("当事人重复追问，接待律师，要得到说明。" + tailB, "followup")).toContain("场景里已写出当事人重复追问和接待律师，但还缺少「回复或说明要接上前次内容」：请写明接待律师要得到或给出接上前次内容的说明或回复，例如「当事人重复追问时，接待律师要得到接上前次内容的说明」"); // R-4：已写出当事人重复追问和接待律师要得到说明，只缺接上前次内容，改用更具体的提示；仍未掌握
    expect(essayMastery("当事人重复追问，接待律师，要得到说明。" + tailB, "followup").mastered).toBe(false);

    for (const essay of [
      progressGood,
      "当事人询问委托进度时，接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师在当事人询问委托进度时。" + tailA,
    ]) {
      expect(essayCoversRequirement(essay, "progress")).toEqual([]);
      expect(essayMastery(essay, "progress").mastered).toBe(true);
    }
    for (const essay of [
      followupGood,
      "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问。接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问；接待律师要得到接上前次内容的说明。" + tailB,
    ]) {
      expect(essayCoversRequirement(essay, "followup")).toEqual([]);
      expect(essayMastery(essay, "followup").mastered).toBe(true);
    }
  });
  it("scene clauses split on any non Han/letter/digit char; dash, bar, bracket lists cannot master", () => {
    const tailA =
      "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
    const tailB =
      "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const seps = ["—", "–", "-", "｜", "|", "（", "）", "·", "•", "~", "～", "_", "+", "*"];
    for (const s of seps) {
      const a = ["当事人询问委托进度", "接待律师", "要用助手查出进度"].join(s) + "。" + tailA;
      const b = ["当事人重复追问", "接待律师", "要得到说明"].join(s) + "。" + tailB;
      expect(essayCoversRequirement(a, "progress")).toContain("作文没有写出谁和场景");
      expect(essayMastery(a, "progress").mastered).toBe(false);
      expect(essayCoversRequirement(b, "followup")).toContain("场景里已写出当事人重复追问和接待律师，但还缺少「回复或说明要接上前次内容」：请写明接待律师要得到或给出接上前次内容的说明或回复，例如「当事人重复追问时，接待律师要得到接上前次内容的说明」"); // R-4：已写出当事人重复追问和接待律师要得到说明，只缺接上前次内容，改用更具体的提示；仍未掌握
      expect(essayMastery(b, "followup").mastered).toBe(false);
    }
    for (const essay of [
      progressGood,
      "当事人询问委托进度时，接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "当事人询问委托进度。接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师在当事人询问委托进度时。" + tailA,
    ]) {
      expect(essayCoversRequirement(essay, "progress")).toEqual([]);
      expect(essayMastery(essay, "progress").mastered).toBe(true);
    }
    for (const essay of [
      followupGood,
      "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问。接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问；接待律师要得到接上前次内容的说明。" + tailB,
    ]) {
      expect(essayCoversRequirement(essay, "followup")).toEqual([]);
      expect(essayMastery(essay, "followup").mastered).toBe(true);
    }
  });
  it("listed 接待律师 joined by conjunction or 的 cannot master; coordinated subjects still can", () => {
    const tailA =
      "抽查一组进度询问，回复给出该委托当前的进度。假设答非所问可能来自检索没有取到这份委托的进度记录。验证办法是查看这些失败会话的检索结果，看有没有取到该委托的进度记录。";
    const tailB =
      "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    for (const sJoin of ["和", "与", "及", "以及", "还有", "或", "的"]) {
      const a = ["当事人询问委托进度", "接待律师", "要用助手查出进度"].join(sJoin) + "。" + tailA;
      const b = ["当事人重复追问", "接待律师", "要得到说明"].join(sJoin) + "。" + tailB;
      expect(essayCoversRequirement(a, "progress")).toContain("作文没有写出谁和场景");
      expect(essayMastery(a, "progress").mastered).toBe(false);
      expect(essayCoversRequirement(b, "followup")).toContain("作文没有写出谁和场景");
      expect(essayMastery(b, "followup").mastered).toBe(false);
    }
    expect(essayMastery("接待律师和要用助手查出进度。当事人询问委托进度。" + tailA, "progress").mastered).toBe(false);
    expect(essayMastery("接待律师和要得到说明。当事人重复追问。" + tailB, "followup").mastered).toBe(false);

    for (const essay of [
      progressGood,
      "接待律师和助理要用助手查出这份委托现在的进度。" + tailA,
      "接待律师和助理在当事人询问委托进度时，要用助手查出进度。" + tailA,
      "当事人询问委托进度时，接待律师要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
      "接待律师需要用助手查出这份委托现在的进度再告诉当事人。" + tailA,
    ]) {
      expect(essayCoversRequirement(essay, "progress")).toEqual([]);
      expect(essayMastery(essay, "progress").mastered).toBe(true);
    }
    for (const essay of [
      followupGood,
      "当事人重复追问同一件事时，接待律师和助理要得到接上前次内容的说明。" + tailB,
      "当事人重复追问和接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB,
    ]) {
      expect(essayCoversRequirement(essay, "followup")).toEqual([]);
      expect(essayMastery(essay, "followup").mastered).toBe(true);
    }
  });

  it("followup scene needs party repeating and a connected reply in one place", () => {
    const tailB =
      "抽查一组重复追问，回复指出此前已说明的内容和当前仍缺的事项。假设重复追问时答非所问可能是因为回复没有带上这次对话前面的内容。验证办法是查看这些重复追问的会话，看回复有没有用到前文。";
    const named = [
      "当事人重复追问。接待律师在当事人。",
      "当事人重复追问，接待律师在当事人。",
      "当事人重复追问。接待律师面对当事人。",
      "当事人重复追问。接待律师要回复。",
      "当事人重复追问。接待律师要说明。",
    ];
    for (const head of named) {
      const essay = head + tailB;
      // R-4：「接待律师要回复」「接待律师要说明」两句改用更具体的提示；「在当事人」「面对当事人」三句仍提示没有写出谁和场景。仍全部未掌握。
      const problems = essayCoversRequirement(essay, "followup");
      if (/接待律师要(回复|说明)/.test(head)) expect(problems).toContain("场景里已写出当事人重复追问和接待律师，但还缺少「回复或说明要接上前次内容」：请写明接待律师要得到或给出接上前次内容的说明或回复，例如「当事人重复追问时，接待律师要得到接上前次内容的说明」");
      else expect(problems).toContain("作文没有写出谁和场景");
      expect(essayMastery(essay, "followup").mastered).toBe(false);
    }
    // 邻近写法：换分隔、换语序、把不完整的接待律师分句写进同一句，仍不能靠别处的「重复追问」拼成场景
    const neighbors = [
      "当事人重复追问；接待律师在当事人。",
      "当事人重复追问、接待律师面对当事人。",
      "当事人重复追问 接待律师要回复。",
      "当事人重复追问/接待律师/要说明。",
      "当事人重复追问——接待律师要回复。",
      "当事人重复追问和接待律师在当事人。",
      "当事人重复追问和接待律师要回复。",
      "当事人重复追问以及接待律师要说明。",
      "接待律师在当事人。当事人重复追问。",
      "接待律师要说明。当事人重复追问。",
      "当事人重复追问。接待律师要得到回复。",
      "当事人重复追问。接待律师要给出说明。",
      "当事人重复追问。接待律师要得到说明。",
      "当事人重复追问时，接待律师要给出说明。",
      "接待律师在当事人重复追问时，要回复。",
      "接待律师在当事人重复追问时。",
      "接待律师面对当事人重复追问时。",
      "当事人重复追问。接待律师在当事人重复追问。",
      "当事人重复追问。接待律师面对当事人重复追问。",
      "当事人重复追问，接待律师要说明。",
      "当事人重复追问；接待律师要回复。",
    ];
    for (const head of neighbors) {
      const essay = head + tailB;
      // R-4：邻近写法里「接待律师要回复/说明」一类改用更具体的提示，其余仍提示没有写出谁和场景。仍全部未掌握。
      const problems = essayCoversRequirement(essay, "followup");
      if (/接待律师.{0,4}要(得到|给出)?(回复|说明)/.test(head)) expect(problems.join("")).toContain("还缺少「回复或说明要接上前次内容」");
      else expect(problems).toContain("作文没有写出谁和场景");
      expect(essayMastery(essay, "followup").mastered).toBe(false);
    }

    const goods = [
      followupGood,
      "当事人重复追问同一件事时，接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问和接待律师要得到接上前次内容的说明。" + tailB,
      "同一位当事人重复追问同一件事时，接待律师要得到接上前面说明的回复。" + tailB,
      "接待律师面对同一位当事人重复追问同一件事时，要得到接上前次内容的说明。" + tailB,
      "接待律师在当事人重复追问同一件事时，要给出接上前次内容的说明。" + tailB,
      "当事人重复追问。接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问；接待律师要得到接上前次内容的说明。" + tailB,
      "当事人重复追问，接待律师要得到接上前次内容的说明。" + tailB,
      "接待律师要得到接上前次内容的说明。当事人重复追问。" + tailB,
      "当事人重复追问。接待律师要得到接上前文的回复。" + tailB,
      "接待律师面对当事人重复追问时，要得到接上前次内容的说明。" + tailB,
      "当事人重复追问同一件事时，接待律师和助理要得到接上前次内容的说明。" + tailB,
    ];
    for (const essay of goods) {
      expect(essayCoversRequirement(essay, "followup")).toEqual([]);
      expect(essayMastery(essay, "followup").mastered).toBe(true);
    }

    expect(essayMastery(progressGood, "progress").mastered).toBe(true);
    expect(essayCoversRequirement(exportGood)).toEqual([]);
    expect(essayCoversRequirement(exportGood, "followup").length).toBeGreaterThan(0);
    expect(essayCoversRequirement(exportGood, "progress").length).toBeGreaterThan(0);
    expect(
      essayCoversRequirement(
        "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
      ).length,
    ).toBe(0);
    expect(
      essayCoversRequirement(
        "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果",
      ).length,
    ).toBeGreaterThan(0);
  });
});

describe("1-12 retry variants: python organize", () => {
  it("variant A reference passes; typical wrong rejected; empty row kept", () => {
    const v = (content.levels as any)["1-12"].retryVariants[0];
    const setup = "items = " + JSON.stringify(v.items);
    const expected = expectedOrganize(v.items);
    expect(expected).toHaveLength(5);
    expect(expected.filter((r) => r.missing)).toHaveLength(1);
    const ref = runPy(setup, v.reference, "organize_feedback(items)");
    expect(ref.ok).toBe(true);
    expect(organizeMatches(ref.result, expected)).toBe(true);
    const w1 = runPy(setup, v.wrong[0], "organize_feedback(items)");
    expect(organizeMatches(w1.result, expected)).toBe(false);
    const w2 = runPy(setup, v.wrong[1], "organize_feedback(items)");
    expect(organizeMatches(w2.result, expected)).toBe(false);
  });

  it("variant B reference passes; empty first row kept; wrong rejected", () => {
    const v = (content.levels as any)["1-12"].retryVariants[1];
    const setup = "items = " + JSON.stringify(v.items);
    const expected = expectedOrganize(v.items);
    expect(expected).toHaveLength(6);
    expect(expected[0].missing).toBe(true);
    const ref = runPy(setup, v.reference, "organize_feedback(items)");
    expect(ref.ok).toBe(true);
    expect(organizeMatches(ref.result, expected)).toBe(true);
    expect(organizeMatches(runPy(setup, v.wrong[0], "organize_feedback(items)").result, expected)).toBe(false);
    expect(organizeMatches(runPy(setup, v.wrong[1], "organize_feedback(items)").result, expected)).toBe(false);
  });
});

describe("hint3 mastery rule unchanged for retry start", () => {
  it("startRetryVariant for 1-01 still clears hint3", () => {
    const prev = startRetryVariant(undefined, () => 0);
    prev.hints.usedHint3 = true;
    const next = startRetryVariant(prev, () => 0.9);
    expect(next.hints.usedHint3).toBe(false);
    expect(VARIANTS_101).toContain(next.current as any);
  });
});
