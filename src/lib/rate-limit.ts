/**
 * Simple fixed-window in-memory limiter. On serverless platforms each instance has its
 * own memory, so this is a first line of defence; the contact action additionally checks
 * a database-backed count (recent_message_count) which is shared across instances.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return {
    check(key: string, now = Date.now()): { ok: boolean; remaining: number } {
      if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= now) {
        hits.set(key, { count: 1, resetAt: now + windowMs });
        return { ok: true, remaining: limit - 1 };
      }
      entry.count += 1;
      return { ok: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
    },
  };
}
