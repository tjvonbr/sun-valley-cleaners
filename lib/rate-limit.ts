// Fixed-window rate limiter held in memory. Best-effort only: each server instance keeps
// its own counts, and they reset when the instance restarts.
export function createRateLimiter(limit: number, windowMs: number) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  // Records a hit for `key`. Returns 0 if it's allowed, otherwise the number of seconds
  // until the key can try again.
  return function hit(key: string): number {
    const now = Date.now();

    // Drop expired entries so the map doesn't grow for the life of the instance.
    windows.forEach((entry, k) => {
      if (entry.resetAt <= now) windows.delete(k);
    });

    const entry = windows.get(key);
    if (!entry) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return 0;
    }
    if (entry.count >= limit) return Math.ceil((entry.resetAt - now) / 1000);
    entry.count += 1;
    return 0;
  };
}
