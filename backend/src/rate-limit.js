export function createRateLimiter({ maxAttempts = 10, windowMs = 60_000, now = () => Date.now() } = {}) {
  const hits = new Map();
  const auditedAt = new Map();

  function check(key) {
    const t = now();
    const cutoff = t - windowMs;
    const prev = hits.get(key) ?? [];
    const recent = prev.filter((ts) => ts > cutoff);
    if (recent.length >= maxAttempts) {
      hits.set(key, recent);
      const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - t) / 1000));
      const lastAudited = auditedAt.get(key);
      const shouldAudit = lastAudited === undefined || lastAudited <= cutoff;
      if (shouldAudit) auditedAt.set(key, t);
      return { allowed: false, retryAfterSec, shouldAudit };
    }
    recent.push(t);
    hits.set(key, recent);
    return { allowed: true, shouldAudit: false };
  }

  function reset() {
    hits.clear();
    auditedAt.clear();
  }

  return { check, reset };
}