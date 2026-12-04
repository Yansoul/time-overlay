/**
 * Sliding-window limit kept in this server instance's memory. Several instances
 * each count on their own, so it slows abuse down rather than enforcing a quota.
 */
export function createRateLimit({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();
  let lastSweep = 0;

  return {
    /** Counts one use of `key`; false when it is over the limit. */
    take(key: string, now = Date.now()): boolean {
      const start = now - windowMs;
      if (now - lastSweep >= windowMs) {
        for (const [entry, times] of hits) {
          if (times[times.length - 1] <= start) {
            hits.delete(entry);
          }
        }
        lastSweep = now;
      }
      const recent = (hits.get(key) ?? []).filter((time) => time > start);
      if (recent.length >= limit) {
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      return true;
    },
    reset(): void {
      hits.clear();
    },
  };
}
