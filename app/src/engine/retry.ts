/**
 * 变体重试引擎（设计 2.2）。
 * 未掌握或用了提示 3 才完成时，从同目标变体里抽题重试：
 * 优先抽还没用过的变体；全都用过时，抽离上次最久的那一道（即 history 里最早的）。
 * 不把正题再拿出来当重试题。
 */

export type RetryState = {
  /** 是否正在做变体重试 */
  active: boolean;
  /** 当前变体编号 */
  current?: string;
  /** 用过的变体顺序，最新在末尾 */
  used: string[];
  /** 1-01 变体输入框草稿 */
  fields?: Record<string, string>;
};

export const VARIANTS_101 = ["1-01-A", "1-01-B"] as const;
export const VARIANTS_102 = ["1-02-A", "1-02-B"] as const;
export const VARIANTS_103 = ["1-03-A", "1-03-B"] as const;
export const VARIANTS_104 = ["1-04-A", "1-04-B"] as const;
export const VARIANTS_105 = ["1-05-A", "1-05-B"] as const;
export const VARIANTS_106 = ["1-06-A", "1-06-B"] as const;
export const VARIANTS_112 = ["1-12-A", "1-12-B"] as const;

export function pickRetryVariantId(
  pool: readonly string[],
  used: readonly string[] = [],
  lastVariant?: string,
): string {
  const seen = new Set(used);
  const unused = pool.filter((id) => !seen.has(id));
  if (unused.length > 0) return unused[0];
  const others = pool.filter((id) => id !== lastVariant);
  if (others.length > 0) {
    // 选离上次最久的那一道
    const ranked = [...others].sort((a, b) => used.lastIndexOf(a) - used.lastIndexOf(b));
    return ranked[0];
  }
  return pool[0];
}

export function startLevelRetry(pool: readonly string[], prev?: RetryState): RetryState {
  const used = prev?.used ? [...prev.used] : [];
  const next = pickRetryVariantId(pool, used, prev?.current);
  used.push(next);
  return {
    active: true,
    current: next,
    used,
    fields: {},
  };
}

export function startRetryVariant(prev?: RetryState): RetryState {
  return startLevelRetry(VARIANTS_101, prev);
}
