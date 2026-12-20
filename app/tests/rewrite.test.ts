import { describe, expect, it } from "vitest";
import { judgeRewrite } from "../src/engine/rewriteJudge";
import { judgeReview } from "../src/engine/reviewJudge";
import { pickRetryVariant, startRetryVariant } from "../src/engine/retry";
import { emptyHintState } from "../src/types";
import { canOpenHint, markHintOpened, unlockAfterSubmit } from "../src/engine/hints";

const aa = { who: "aa", situation: "aa", goal: "aa", done: "aa" };

describe("B1 1-01 rewrite judgement", () => {
  it("rejects four fields filled with aa", () => {
    expect(judgeRewrite("main", aa).ok).toBe(false);
  });

  it("R-2: the old placeholder examples used to pass, which is why they were removed from the UI", () => {
    const r = judgeRewrite("main", {
      who: "例如：律所接待律师",
      situation: "例如：要把上周咨询记录交给主办律师核对时",
      goal: "例如：拿到约定范围内的咨询记录",
      done: "例如：抽查时导出内容是咨询记录而不是收费说明",
    });
    expect(r.ok).toBe(true);
  });

  it("accepts the curriculum acceptable direction", () => {
    const r = judgeRewrite("main", {
      who: "接待律师",
      situation: "接待律师要把咨询记录导出来，交给主办律师核对",
      goal: "拿到约定范围内的咨询记录，而不是另一段收费说明",
      done: "抽查这类导出请求时，接待律师能拿到约定范围内的咨询记录",
    });
    expect(r.ok).toBe(true);
  });

  it("rejects writing 加个导出按钮 as the requirement", () => {
    const r = judgeRewrite("main", {
      who: "接待律师",
      situation: "律所接待律师要导出咨询记录时",
      goal: "加个导出按钮",
      done: "抽查时能导出咨询记录",
    });
    expect(r.ok).toBe(false);
  });

  it("rejects 优化体验 as the completion standard", () => {
    const r = judgeRewrite("main", {
      who: "接待律师",
      situation: "要把咨询记录导出交给主办律师核对时",
      goal: "拿到约定范围内的咨询记录",
      done: "优化体验，让大家满意为止",
    });
    expect(r.ok).toBe(false);
  });
});

describe("B4 review variants", () => {
  it("variant B filled aa, 手机, 历史, xx is not completed", () => {
    expect(judgeReview("1-01-B", { who: "aa", situation: "手机", goal: "历史", done: "xx" }).ok).toBe(false);
  });

  it("variant B rejects export-context sentences padded with 手机 and 历史", () => {
    const r = judgeReview("1-01-B", {
      who: "接待律师",
      situation: "上周咨询记录 手机",
      goal: "范围内的记录 历史",
      done: "抽查内容是咨询记录",
    });
    expect(r.ok).toBe(false);
  });

  it("variant B rejects 支持在手机查看", () => {
    const r = judgeReview("1-01-B", {
      who: "接待律师",
      situation: "接待律师在外面接待当事人时",
      goal: "回看当事人的历史回复",
      done: "支持在手机查看历史回复即可",
    });
    expect(r.ok).toBe(false);
  });

  it("variant A rejects keyword-only fields", () => {
    expect(judgeReview("1-01-A", { who: "aa", situation: "材料", goal: "排序", done: "xx" }).ok).toBe(false);
  });
});

describe("B2 retry variants for 1-01", () => {
  it("prefers an unused variant", () => {
    expect(pickRetryVariant(["1-01-A"])).toBe("1-01-B");
    expect(pickRetryVariant(["1-01-B"])).toBe("1-01-A");
  });

  it("when both were used, picks the one used longer ago", () => {
    expect(pickRetryVariant(["1-01-A", "1-01-B", "1-01-A"])).toBe("1-01-B");
    expect(pickRetryVariant(["1-01-B", "1-01-A", "1-01-B"])).toBe("1-01-A");
  });

  it("a new variant attempt starts with fresh hints, so hint 3 does not carry over", () => {
    let h = emptyHintState();
    h = unlockAfterSubmit(h);
    h = markHintOpened(h, 1) as typeof h;
    h = unlockAfterSubmit(h);
    h = markHintOpened(h, 2) as typeof h;
    h = unlockAfterSubmit(h);
    h = markHintOpened(h, 3) as typeof h;
    expect(h.usedHint3).toBe(true);
    const next = startRetryVariant({ active: true, current: "1-01-A", used: ["1-01-A"], fields: {}, hints: h });
    expect(next.current).toBe("1-01-B");
    expect(next.hints.usedHint3).toBe(false);
    expect(canOpenHint(next.hints, 1)).toBe(false);
  });

  it("variant mastery uses the same line: qualified variant answer passes, aa fails", () => {
    expect(judgeRewrite("1-01-B", aa).ok).toBe(false);
    const good = judgeRewrite("1-01-A", {
      who: "接待律师",
      situation: "当事人交来材料之后",
      goal: "把案件材料按名称排好，让主办律师接着看",
      done: "抽查这类请求时，材料按约定方式排好",
    });
    expect(good.ok).toBe(true);
  });
});

const paddedB = {
  who: "接待律师律师",
  situation: "手机啊啊啊啊啊",
  goal: "历史啊啊啊啊啊",
  done: "打开历史啊啊啊",
};

describe("B4 padded keywords", () => {
  it("review variant B rejects padded keywords", () => {
    expect(judgeReview("1-01-B", paddedB).ok).toBe(false);
  });

  it("1-01 variant retry rejects the same padded keywords", () => {
    expect(judgeRewrite("1-01-B", paddedB).ok).toBe(false);
  });

  it("qualified variant B rewrite still completes review", () => {
    expect(judgeReview("1-01-B", {
      who: "接待律师",
      situation: "在外面接待、不在办公室电脑前",
      goal: "回看这位当事人上次问过什么",
      done: "在手机上能打开该当事人此前的回复",
    }).ok).toBe(true);
  });

  it("qualified variant A rewrite still masters the retry", () => {
    expect(judgeRewrite("1-01-A", {
      who: "接待律师",
      situation: "当事人交来材料之后",
      goal: "把案件材料按名称排好，让主办律师接着看",
      done: "抽查这类请求时，材料按约定方式排好",
    }).ok).toBe(true);
  });
});

const timePadB = {
  who: "接待律师律师",
  situation: "手机历史的时候",
  goal: "历史回复看一下",
  done: "打开历史回复一下",
};
const repeatPadB = {
  who: "接待律师",
  situation: "手机手机时历史",
  goal: "历史历史看回复",
  done: "打开打开历史回复",
};
const timePadA = {
  who: "接待律师",
  situation: "案件材料的时候",
  goal: "整理材料一下",
  done: "排好材料一下",
};

describe("B4 keyword answers with 的时候、时、一下", () => {
  it("review variant B rejects 的时候 / 一下 keyword answers", () => {
    expect(judgeReview("1-01-B", timePadB).ok).toBe(false);
  });

  it("1-01 variant B retry rejects 的时候 / 一下 keyword answers", () => {
    expect(judgeRewrite("1-01-B", timePadB).ok).toBe(false);
  });

  it("review variant B rejects repeated keyword answers with 时", () => {
    expect(judgeReview("1-01-B", repeatPadB).ok).toBe(false);
  });

  it("1-01 variant B retry rejects repeated keyword answers with 时", () => {
    expect(judgeRewrite("1-01-B", repeatPadB).ok).toBe(false);
  });

  it("review variant A rejects 的时候 / 一下 keyword answers", () => {
    expect(judgeReview("1-01-A", timePadA).ok).toBe(false);
  });

  it("1-01 variant A retry rejects 的时候 / 一下 keyword answers", () => {
    expect(judgeRewrite("1-01-A", timePadA).ok).toBe(false);
  });

  it("specified padded keywords stay rejected", () => {
    expect(judgeReview("1-01-B", paddedB).ok).toBe(false);
    expect(judgeRewrite("1-01-B", paddedB).ok).toBe(false);
  });

  it("qualified variant B rewrite still completes review and masters retry", () => {
    const good = {
      who: "接待律师",
      situation: "在外面接待、不在办公室电脑前",
      goal: "回看这位当事人上次问过什么",
      done: "在手机上能打开该当事人此前的回复",
    };
    expect(judgeReview("1-01-B", good).ok).toBe(true);
    expect(judgeRewrite("1-01-B", good).ok).toBe(true);
  });
});

const leftoverTestB = {
  who: "接待律师",
  situation: "手机历史的时候测试",
  goal: "历史回复看一下测试",
  done: "打开历史回复一下测试",
};
const leftoverTodayB = {
  who: "接待律师",
  situation: "手机历史的时候今天",
  goal: "看历史回复今天",
  done: "打开历史回复今天",
};
const leftoverTestA = {
  who: "接待律师",
  situation: "案件材料的时候测试",
  goal: "整理材料一下测试",
  done: "排好材料一下测试",
};

describe("B4 keywords followed by unrelated words", () => {
  it("review and retry reject variant B keywords plus 测试", () => {
    expect(judgeReview("1-01-B", leftoverTestB).ok).toBe(false);
    expect(judgeRewrite("1-01-B", leftoverTestB).ok).toBe(false);
  });

  it("review and retry reject variant B keywords plus 今天", () => {
    expect(judgeReview("1-01-B", leftoverTodayB).ok).toBe(false);
    expect(judgeRewrite("1-01-B", leftoverTodayB).ok).toBe(false);
  });

  it("review and retry reject variant A keywords plus 测试", () => {
    expect(judgeReview("1-01-A", leftoverTestA).ok).toBe(false);
    expect(judgeRewrite("1-01-A", leftoverTestA).ok).toBe(false);
  });

  it("qualified variant rewrites still pass", () => {
    expect(judgeReview("1-01-B", {
      who: "接待律师",
      situation: "在外面接待、不在办公室电脑前",
      goal: "回看这位当事人上次问过什么",
      done: "在手机上能打开该当事人此前的回复",
    }).ok).toBe(true);
    expect(judgeRewrite("1-01-A", {
      who: "接待律师",
      situation: "当事人交来材料之后",
      goal: "把案件材料按名称排好，让主办律师接着看",
      done: "抽查这类请求时，材料按约定方式排好",
    }).ok).toBe(true);
  });
});

describe("B4 check words appended to keywords", () => {
  const wordsB = {
    who: "接待律师",
    situation: "手机历史的时候外面",
    goal: "历史回复看一下问过",
    done: "打开历史回复一下抽查",
  };
  const wordsA = {
    who: "接待律师",
    situation: "案件材料的时候当事人交来",
    goal: "整理材料一下按名称",
    done: "排好材料一下抽查",
  };

  it("review and retry reject variant B keywords plus 外面、问过、抽查", () => {
    expect(judgeReview("1-01-B", wordsB).ok).toBe(false);
    expect(judgeRewrite("1-01-B", wordsB).ok).toBe(false);
  });

  it("review and retry reject variant A keywords plus 当事人交来、按名称、抽查", () => {
    expect(judgeReview("1-01-A", wordsA).ok).toBe(false);
    expect(judgeRewrite("1-01-A", wordsA).ok).toBe(false);
  });

  it("qualified variant rewrites still pass after the check-word fix", () => {
    expect(judgeRewrite("1-01-B", {
      who: "接待律师",
      situation: "在外面接待、不在办公室电脑前",
      goal: "回看这位当事人上次问过什么",
      done: "在手机上能打开该当事人此前的回复",
    }).ok).toBe(true);
    expect(judgeRewrite("1-01-A", {
      who: "接待律师",
      situation: "当事人交来材料之后",
      goal: "把案件材料按名称排好，让主办律师接着看",
      done: "抽查这类请求时，材料按约定方式排好",
    }).ok).toBe(true);
  });
});

describe("B4 check phrases pasted into keywords", () => {
  const phraseB = {
    who: "接待律师",
    situation: "手机历史的时候在外面接待",
    goal: "历史回复看一下问过什么",
    done: "能打开此前回复",
  };
  const phraseA = {
    who: "接待律师",
    situation: "的时候当事人交来材料",
    goal: "一下按名称排好",
    done: "抽查按名称排好",
  };

  it("review and retry reject variant B keywords plus check phrases", () => {
    expect(judgeReview("1-01-B", phraseB).ok).toBe(false);
    expect(judgeRewrite("1-01-B", phraseB).ok).toBe(false);
  });

  it("review and retry reject variant A keywords plus check phrases", () => {
    expect(judgeReview("1-01-A", phraseA).ok).toBe(false);
    expect(judgeRewrite("1-01-A", phraseA).ok).toBe(false);
  });

  it("qualified variant rewrites still pass after phrase stuffing is rejected", () => {
    expect(judgeRewrite("1-01-B", {
      who: "接待律师",
      situation: "在外面接待、不在办公室电脑前",
      goal: "回看这位当事人上次问过什么",
      done: "在手机上能打开该当事人此前的回复",
    }).ok).toBe(true);
    expect(judgeRewrite("1-01-A", {
      who: "接待律师",
      situation: "当事人交来材料之后",
      goal: "把案件材料按名称排好，让主办律师接着看",
      done: "抽查这类请求时，材料按约定方式排好",
    }).ok).toBe(true);
  });
});

describe("B4 keyword answers that still passed, and the qualified variant B that was rejected", () => {
  const keywordB = {
    who: "接待律师",
    situation: "在外面接待情况下",
    goal: "这位当事人历史回复看一下",
    done: "手机上当事人能打开此前回复",
  };
  const keywordA1 = {
    who: "接待律师",
    situation: "时当事人交来材料",
    goal: "材料按名称排",
    done: "抽查约定排好材料",
  };
  const keywordA2 = {
    who: "接待律师",
    situation: "今天天气不错当事人交来材料时",
    goal: "材料按名称排好看一下",
    done: "抽查材料按名称",
  };
  const previouslyGoodB = {
    who: "接待律师",
    situation: "接待律师在外面用手机时",
    goal: "回看这位当事人上次问过什么",
    done: "抽查时能打开此前的历史回复",
  };

  it("review and retry reject variant B keyword answer", () => {
    expect(judgeReview("1-01-B", keywordB).ok).toBe(false);
    expect(judgeRewrite("1-01-B", keywordB).ok).toBe(false);
  });

  it("review and retry reject variant A keyword answers", () => {
    expect(judgeReview("1-01-A", keywordA1).ok).toBe(false);
    expect(judgeRewrite("1-01-A", keywordA1).ok).toBe(false);
    expect(judgeReview("1-01-A", keywordA2).ok).toBe(false);
    expect(judgeRewrite("1-01-A", keywordA2).ok).toBe(false);
  });

  it("previously qualified variant B still completes review and masters retry", () => {
    expect(judgeReview("1-01-B", previouslyGoodB).ok).toBe(true);
    expect(judgeRewrite("1-01-B", previouslyGoodB).ok).toBe(true);
  });

  it("test qualified variant B and qualified variant A still pass", () => {
    expect(judgeRewrite("1-01-B", {
      who: "接待律师",
      situation: "在外面接待、不在办公室电脑前",
      goal: "回看这位当事人上次问过什么",
      done: "在手机上能打开该当事人此前的回复",
    }).ok).toBe(true);
    expect(judgeRewrite("1-01-A", {
      who: "接待律师",
      situation: "当事人交来材料之后",
      goal: "把案件材料按名称排好，让主办律师接着看",
      done: "抽查这类请求时，材料按约定方式排好",
    }).ok).toBe(true);
  });
});

describe("B4 variant B goal fragments", () => {
  const frag1 = {
    who: "接待律师",
    situation: "在外面用手机时",
    goal: "回看这位当事人上次",
    done: "抽查时能打开历史回复",
  };
  const frag2 = {
    who: "接待律师",
    situation: "在外面接待用手机时",
    goal: "回看这位当事人问过",
    done: "抽查时能打开此前的历史回复",
  };

  it("review and retry reject variant B goals that stop at 上次 or 问过", () => {
    expect(judgeReview("1-01-B", frag1).ok).toBe(false);
    expect(judgeRewrite("1-01-B", frag1).ok).toBe(false);
    expect(judgeReview("1-01-B", frag2).ok).toBe(false);
    expect(judgeRewrite("1-01-B", frag2).ok).toBe(false);
  });

  it("previously qualified variant B still passes after goal fragments are rejected", () => {
    const good = {
      who: "接待律师",
      situation: "接待律师在外面用手机时",
      goal: "回看这位当事人上次问过什么",
      done: "抽查时能打开此前的历史回复",
    };
    expect(judgeReview("1-01-B", good).ok).toBe(true);
    expect(judgeRewrite("1-01-B", good).ok).toBe(true);
  });
});
