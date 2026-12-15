import { describe, expect, it } from "vitest";
import { essayCoversRequirement, limitationCoversQuestion, writingMastery } from "../src/engine/writing";
import { judgeRewrite } from "../src/engine/rewriteJudge";

const limitationGood = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
const essayGood =
  "接待律师要把咨询记录导出来交给主办律师核对。完成标准：抽查导出内容是咨询记录。假设：检索没取到导出说明，验证办法是看失败会话检索结果。";

describe("P-2 limitation must answer the question", () => {
  it("rejects 今天天气不错 even when both evidence boxes quote it", () => {
    const text = "今天天气不错";
    const r = writingMastery({
      essay: text,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 4, evidence: text },
        { id: "scope", score: 4, evidence: text },
      ],
      contentProblems: limitationCoversQuestion(text),
    });
    expect(r.mastered).toBe(false);
  });

  it("accepts the curriculum limitation explanation", () => {
    const r = writingMastery({
      essay: limitationGood,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 4, evidence: "不能。这只说明这一周有点击导出咨询记录的事件" },
        { id: "scope", score: 4, evidence: "三行只来自两家律所" },
      ],
      contentProblems: limitationCoversQuestion(limitationGood),
    });
    expect(r.mastered).toBe(true);
  });

  it("still rejects a missing limitation", () => {
    const r = writingMastery({
      essay: "",
      rubricIds: ["cannot_prove", "scope"],
      scores: [],
      contentProblems: [],
    });
    expect(r.mastered).toBe(false);
  });

  it("still rejects evidence whose prefix is in the limitation but whose tail is not", () => {
    const r = writingMastery({
      essay: limitationGood,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 4, evidence: "不能。这只说明这一周有点击导出咨询记录的事件，后面是编造的" },
        { id: "scope", score: 4, evidence: "三行只来自两家律所" },
      ],
      contentProblems: limitationCoversQuestion(limitationGood),
    });
    expect(r.mastered).toBe(false);
  });
});

describe("P-3 essay must cover the requirement page", () => {
  it("rejects 随便写一句测试。 even when four evidence boxes quote it", () => {
    const text = "随便写一句测试。";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: "随便写一句测试" })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  it("accepts a qualified essay with full excerpts", () => {
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: essayGood,
      rubricIds: ids,
      scores: [
        { id: "audience", score: 5, evidence: "接待律师要把咨询记录导出来" },
        { id: "done", score: 4, evidence: "抽查导出内容是咨询记录" },
        { id: "hypothesis", score: 4, evidence: "检索没取到导出说明" },
        { id: "no_fact", score: 4, evidence: "验证办法是看失败会话检索结果" },
      ],
      contentProblems: essayCoversRequirement(essayGood),
    });
    expect(r.mastered).toBe(true);
  });

  it("uses Chinese dimension names instead of internal ids", () => {
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: essayGood,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: "见正文" })),
    });
    const joined = r.reasons.join("；");
    expect(joined).toContain("对象和场景具体");
    expect(joined).toContain("完成标准可检查");
    expect(joined).toContain("假设被标出，并且有验证办法");
    expect(joined).toContain("没有把未验证的判断写成事实");
    expect(joined).not.toContain("audience");
    expect(joined).not.toContain("no_fact");
  });
});

describe("P-1 测试测试 stays rejected", () => {
  it("does not master 1-01 when four fields are 测试测试", () => {
    expect(judgeRewrite("main", { who: "测试测试", situation: "测试测试", goal: "测试测试", done: "测试测试" }).ok).toBe(false);
  });
});

describe("keyword-stacked writing still cannot master", () => {
  it("rejects limitation 不能证明今天天气不错，这一周 when both evidence boxes quote it", () => {
    const text = "不能证明今天天气不错，这一周";
    const r = writingMastery({
      essay: text,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 4, evidence: text },
        { id: "scope", score: 4, evidence: text },
      ],
      contentProblems: limitationCoversQuestion(text),
    });
    expect(r.mastered).toBe(false);
  });

  it("rejects essay 接待律师时完成标准假设验证 when four evidence boxes quote it", () => {
    const text = "接待律师时完成标准假设验证";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });
});

describe("writing check words added to unrelated text", () => {
  it("rejects limitation that adds 点击 after an unrelated denial", () => {
    const text = "不能证明今天天气不错，这一周点击";
    const r = writingMastery({
      essay: text,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 4, evidence: text },
        { id: "scope", score: 4, evidence: text },
      ],
      contentProblems: limitationCoversQuestion(text),
    });
    expect(r.mastered).toBe(false);
  });

  it("rejects limitation that adds 律所 after an unrelated denial", () => {
    const text = "不能证明今天天气不错，这一周律所";
    const r = writingMastery({
      essay: text,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 4, evidence: text },
        { id: "scope", score: 4, evidence: text },
      ],
      contentProblems: limitationCoversQuestion(text),
    });
    expect(r.mastered).toBe(false);
  });

  it("rejects essay that only lines up 导出、抽查、验证、查看", () => {
    const text = "接待律师导出抽查假设天气不错今天验证查看请求内容";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });
});

describe("writing check phrases pasted into unrelated text", () => {
  const limitations = [
    "不能证明所有律所都要按钮，今天天气不错，只是点击",
    "不能证明按钮，今天天气不错，只说明律所",
    "不能证明导出，随便写一句，部分律所",
  ];
  for (const text of limitations) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 4, evidence: text },
          { id: "scope", score: 4, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const essays = [
    "接待律师要把导出。抽查内容是。假设导出。验证查看导出",
    "接待律师要把导出今天天气不错。抽查内容是今天天气不错。假设导出天气。验证查看导出天气",
  ];
  for (const text of essays) {
    it("rejects essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 4, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(false);
    });
  }
});

describe("new writing check phrases and previously qualified essay", () => {
  const limitations = [
    "不能证明所有律所都要按钮，今天天气不错，两家律所",
    "不能证明所有律所都要按钮，随便写一句，部分律所点击",
    "不能证明按钮，今天天气不错，只来自律所",
  ];
  for (const text of limitations) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 4, evidence: text },
          { id: "scope", score: 4, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const essays = [
    "接待律师要把咨询记录。抽查咨询记录。假设检索。验证查看检索",
    "接待律师要把核对咨询记录今天天气不错。抽查内容是咨询记录。假设失败天气。验证查看失败",
  ];
  for (const text of essays) {
    it("rejects essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 4, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  it("previously qualified essay still masters", () => {
    const text = "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(true);
  });
});

describe("new limitation phrases and new essay fragments", () => {
  const limitations = [
    "不能证明所有律所都要按钮，今天天气不错，只来自两家律所",
    "不能证明所有律所都要按钮，随便写一句，只有两家律所",
    "不能证明按钮，今天天气不错，只来自部分律所",
    "不能证明所有律所都要按钮，今天天气不错，只有部分律所点击",
  ];
  for (const text of limitations) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 4, evidence: text },
          { id: "scope", score: 4, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const essays = [
    "接待律师要把导出咨询记录今天天气不错。抽查内容是咨询记录。假设可能天气。验证办法查看是否",
    "接待律师要把导出咨询记录。抽查咨询记录。假设需要天气不错。验证办法查看包含",
  ];
  for (const text of essays) {
    it("rejects essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 4, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  it("previously qualified essay continues to master", () => {
    const text = "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 4, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(true);
  });
});

describe("longer limitation phrases and verification stopped at 是否包含", () => {
  const limitations = [
    "不能证明所有律所都要按钮，今天天气不错，只是导出点击",
    "不能证明所有律所都要按钮，今天天气不错，三行只来自两家律所",
    "不能证明所有律所都要按钮，随便写一句，这些行只来自部分律所",
    "不能证明按钮，今天天气不错，这个结果只来自两家律所",
  ];
  for (const text of limitations) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  it("rejects essay whose verification stops at 是否包含", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看这些会话是否包含";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  it("short limitation that states the reason still masters", () => {
    const text = "不能证明所有律所都要按钮，因为三行只来自两家律所。";
    const r = writingMastery({
      essay: text,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 5, evidence: text },
        { id: "scope", score: 5, evidence: text },
      ],
      contentProblems: limitationCoversQuestion(text),
    });
    expect(r.mastered).toBe(true);
  });

  it("qualified limitation still masters", () => {
    const text = "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。";
    const r = writingMastery({
      essay: text,
      rubricIds: ["cannot_prove", "scope"],
      scores: [
        { id: "cannot_prove", score: 5, evidence: text },
        { id: "scope", score: 5, evidence: text },
      ],
      contentProblems: limitationCoversQuestion(text),
    });
    expect(r.mastered).toBe(true);
  });

  it("verification that names what is contained still masters", () => {
    const text = "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(true);
  });

  it("previously qualified essay still masters", () => {
    const text = "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(true);
  });
});

describe("cause words after unrelated sentences and short result explanations", () => {
  const rejected = [
    "不能证明所有律所都要按钮，今天天气不错，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，随便写一句，所以这些行只来自部分律所",
    "不能证明所有律所都要按钮，今天天气不错，这只说明导出点击",
    "不能证明所有律所都要按钮，这只是这一周天气不错导出点击",
  ];
  for (const text of rejected) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const restored = [
    "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
    "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  ];
  for (const text of restored) {
    it("accepts limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(true);
    });
  }

  it("rejects verification that only ends with 检索结果", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法天气不错检索结果";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  it("verification that names what is contained still masters", () => {
    const text = "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(true);
  });
});

describe("unrelated sentences carrying topic words", () => {
  const rejected = [
    "不能证明所有律所都要按钮，今天天气不错的导出，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，随便写一句律所，所以这些行只来自部分律所",
    "不能证明所有律所都要按钮，今天天气不错的点击，这只说明这一周有导出点击",
    "不能证明所有律所都要按钮，今天天气不错按钮，三行只来自两家律所",
  ];
  for (const text of rejected) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const accepted = [
    "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
    "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  ];
  for (const text of accepted) {
    it("accepts limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(true);
    });
  }

  it("rejects verification 查看天气不错检索结果", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  for (const text of [
    "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。",
  ]) {
    it("accepts essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 5, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(true);
    });
  }
});

describe("unrelated sentences carrying connectors or negation words", () => {
  const rejected = [
    "不能证明所有律所都要按钮，而且今天天气不错，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，并且今天天气不错，三行只来自两家律所",
    "不能证明所有律所都要按钮，同时随便写一句，所以这些行只来自部分律所",
    "不能证明所有律所都要按钮，今天天气不错也不能，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，今天天气无法判断，这只说明这一周有导出点击",
  ];
  for (const text of rejected) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const accepted = [
    "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
    "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  ];
  for (const text of accepted) {
    it("accepts limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(true);
    });
  }

  it("still rejects verification 查看天气不错检索结果", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  for (const text of [
    "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。",
  ]) {
    it("still accepts essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 5, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(true);
    });
  }
});

describe("middle clauses that are only connectors and negation words", () => {
  const rejected = [
    "不能证明所有律所都要按钮，而且不能，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，并且无法，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，同时无法，三行只来自两家律所",
    "不能证明所有律所都要按钮，不能，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，无法，因为三行只来自两家律所",
    "不能。无法。这只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要按钮，而且今天天气不错，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，今天天气不错的导出，因为三行只来自两家律所",
  ];
  for (const text of rejected) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const accepted = [
    "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
    "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  ];
  for (const text of accepted) {
    it("accepts limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(true);
    });
  }

  it("still rejects verification 查看天气不错检索结果", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  for (const text of [
    "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。",
  ]) {
    it("still accepts essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 5, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(true);
    });
  }
});

describe("middle clauses that do not say what the result shows, and connector plus sample limit", () => {
  const rejected = [
    "不能证明所有律所都要按钮，没有说明结果，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，没有说明结果，这只说明这一周有导出点击",
    "不能证明所有律所都要按钮，而且没有说明结果，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，不能证明按钮，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，而且不能，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，并且无法，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，同时无法，三行只来自两家律所",
    "不能证明所有律所都要按钮，不能，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，无法，因为三行只来自两家律所",
  ];
  for (const text of rejected) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const accepted = [
    "不能证明所有律所都要按钮，而且三行只来自两家律所。",
    "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
    "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  ];
  for (const text of accepted) {
    it("accepts limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(true);
    });
  }

  it("still rejects verification 查看天气不错检索结果", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  for (const text of [
    "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。",
  ]) {
    it("still accepts essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 5, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(true);
    });
  }
});

describe("middle clauses that only restate the denial", () => {
  const rejected = [
    "不能证明所有律所都要按钮，无法证明所有律所，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，无法证明所有律所，这只说明这一周有导出点击",
    "不能证明所有律所都要按钮，不能证明所有律所都要按钮，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，而且无法证明所有律所，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，没有说明结果，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，不能证明按钮，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，而且不能，因为三行只来自两家律所",
  ];
  for (const text of rejected) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const accepted = [
    "不能证明所有律所都要按钮，而且三行只来自两家律所。",
    "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
    "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  ];
  for (const text of accepted) {
    it("accepts limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(true);
    });
  }

  it("still rejects verification 查看天气不错检索结果", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  for (const text of [
    "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。",
  ]) {
    it("still accepts essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 5, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(true);
    });
  }
});

describe("purpose clause with unrelated words stuffed around it", () => {
  const rejected = [
    "不能证明所有律所都要按钮，没有说明结果律所要做什么天气，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，无法证明所有律所，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，没有说明结果，因为三行只来自两家律所",
  ];
  for (const text of rejected) {
    it("rejects limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(false);
    });
  }

  const accepted = [
    "不能证明所有律所都要按钮，没有说明律所要做什么，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，没有说明提出按钮的律所要拿导出结果做什么，因为三行只来自两家律所",
    "不能证明所有律所都要按钮，而且三行只来自两家律所。",
    "不能证明所有律所都要按钮，只说明这一周有点击导出咨询记录的事件",
    "不能证明所有律所都要导出按钮。查询只说明这一周有导出咨询记录的点击。",
    "不能证明所有律所都要按钮，因为三行只来自两家律所。",
    "不能。这只说明这一周有点击导出咨询记录的事件；三行只来自两家律所，而且没有说明提出按钮的律所要拿导出结果做什么。",
  ];
  for (const text of accepted) {
    it("accepts limitation: " + text, () => {
      const r = writingMastery({
        essay: text,
        rubricIds: ["cannot_prove", "scope"],
        scores: [
          { id: "cannot_prove", score: 5, evidence: text },
          { id: "scope", score: 5, evidence: text },
        ],
        contentProblems: limitationCoversQuestion(text),
      });
      expect(r.mastered).toBe(true);
    });
  }

  it("still rejects verification 查看天气不错检索结果", () => {
    const text = "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法查看天气不错检索结果";
    const ids = ["audience", "done", "hypothesis", "no_fact"];
    const r = writingMastery({
      essay: text,
      rubricIds: ids,
      scores: ids.map((id) => ({ id, score: 5, evidence: text })),
      contentProblems: essayCoversRequirement(text),
    });
    expect(r.mastered).toBe(false);
  });

  for (const text of [
    "接待律师要把导出咨询记录。抽查咨询记录。假设当事人需要记录。验证办法看检索结果",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些会话是否包含咨询记录。",
    "接待律师要把导出咨询记录交给主办律师核对。抽查时导出的内容是咨询记录。假设是当事人需要这些记录。验证办法是查看这些请求里是否包含咨询记录。",
  ]) {
    it("still accepts essay: " + text, () => {
      const ids = ["audience", "done", "hypothesis", "no_fact"];
      const r = writingMastery({
        essay: text,
        rubricIds: ids,
        scores: ids.map((id) => ({ id, score: 5, evidence: text })),
        contentProblems: essayCoversRequirement(text),
      });
      expect(r.mastered).toBe(true);
    });
  }
});
