import { describe, expect, it } from "vitest";
import { judgeReview } from "../src/engine/reviewJudge";

const exportCopy = {
  who: "接待律师",
  situation: "接待律师在核对上周咨询记录时",
  goal: "要拿到范围内的记录",
  done: "抽查时内容是咨询记录",
};

describe("review round", () => {
  it("rejects the export-topic answer copied onto variant B", () => {
    expect(judgeReview("1-01-B", exportCopy).ok).toBe(false);
  });

  it("accepts variant B when the phone history situation is written", () => {
    const r = judgeReview("1-01-B", {
      who: "接待律师",
      situation: "在外面接待、不在办公室电脑前",
      goal: "回看这位当事人上次问过什么",
      done: "在手机上能打开该当事人此前的回复",
    });
    expect(r.ok).toBe(true);
  });

  it("accepts variant A when materials are ordered", () => {
    const r = judgeReview("1-01-A", {
      who: "接待律师",
      situation: "当事人交来材料之后",
      goal: "把案件材料按名称排好，让主办律师接着看",
      done: "抽查时材料按约定方式排好",
    });
    expect(r.ok).toBe(true);
  });

  it("rejects variant A when the answer is about phone history", () => {
    const r = judgeReview("1-01-A", {
      who: "接待律师",
      situation: "在外面接待",
      goal: "回看上次问过什么",
      done: "在手机上能打开此前的回复",
    });
    expect(r.ok).toBe(false);
  });
});
