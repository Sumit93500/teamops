export function createRateLimiter({ maxAttempts = 10, windowMs = 60_000, now = () => Date.now() } = {}) {
  const hits = new Map();

  function check(key) {
    const t = now();
    const cutoff = t - windowMs;
    const prev = hits.get(key) ?? [];
    const recent = prev.filter((ts) => ts > cutoff);
    if (recent.length >= maxAttempts) {
      hits.set(key, recent);
      const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - t) / 1000));
      return { allowed: false, retryAfterSec };
    }
    recent.push(t);
    hits.set(key, recent);
    return { allowed: true };
  }

  function reset() {
    hits.clear();
  }

  return { check, reset };
}