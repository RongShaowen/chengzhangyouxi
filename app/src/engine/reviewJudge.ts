/** 复习回合：1-01 变体。与正题、重试变体用同一套改写判定。 */
import { judgeRewrite, type RewriteFields } from "./rewriteJudge";

export function judgeReview(
  variantId: string,
  fields: RewriteFields,
): { ok: boolean; reason: string } {
  const topic = variantId === "1-01-A" ? "1-01-A" : variantId === "1-01-B" ? "1-01-B" : null;
  if (!topic) return { ok: false, reason: "未知的复习变体" };
  const r = judgeRewrite(topic, fields);
  return { ok: r.ok, reason: r.reason };
}
