/** 关卡重试变体的抽取与尝试状态（设计 4.3）。 */
import { emptyHintState, type HintState } from "../types";

export const VARIANTS_101 = ["1-01-A", "1-01-B"] as const;
export type Variant101 = (typeof VARIANTS_101)[number];

export const VARIANTS_102 = ["1-02-A", "1-02-B"] as const;
export const VARIANTS_103 = ["1-03-A", "1-03-B"] as const;
export const VARIANTS_104 = ["1-04-A", "1-04-B"] as const;
export const VARIANTS_105 = ["1-05-A", "1-05-B"] as const;
export const VARIANTS_106 = ["1-06-A", "1-06-B"] as const;
export const VARIANTS_112 = ["1-12-A", "1-12-B"] as const;

export type RetryState = {
  active: boolean;
  current?: string;
  /** 按使用先后记录抽到过的变体 */
  used: string[];
  fields: Record<string, string>;
  hints: HintState;
};

/** @deprecated 兼容旧名；与 RetryState 相同 */
export type Retry101 = RetryState;

/** 优先抽还没用过的变体；都用过则抽离上次使用更久的那一道。 */
export function pickRetryVariantId(
  variantIds: readonly string[],
  used: string[],
  rand: () => number = Math.random,
): string {
  const unused = variantIds.filter((id) => !used.includes(id));
  if (unused.length === 1) return unused[0];
  if (unused.length > 1) {
    const idx = Math.floor(rand() * unused.length);
    return unused[Math.min(idx, unused.length - 1)];
  }
  let best = variantIds[0];
  let bestLast = Number.POSITIVE_INFINITY;
  for (const id of variantIds) {
    const last = used.lastIndexOf(id);
    if (last < bestLast) {
      bestLast = last;
      best = id;
    }
  }
  return best;
}

/** 1-01：优先抽还没用过的变体；两道都用过，抽离上次使用更久的那一道。 */
export function pickRetryVariant(used: string[], rand: () => number = Math.random): Variant101 {
  return pickRetryVariantId(VARIANTS_101, used, rand) as Variant101;
}

export function startRetryVariant(prev: RetryState | undefined, rand?: () => number): RetryState {
  return startLevelRetry(VARIANTS_101, prev, rand);
}

export function startLevelRetry(
  variantIds: readonly string[],
  prev: RetryState | undefined,
  rand?: () => number,
): RetryState {
  const used = prev?.used ? [...prev.used] : [];
  const current = pickRetryVariantId(variantIds, used, rand);
  used.push(current);
  return { active: true, current, used, fields: {}, hints: emptyHintState() };
}
