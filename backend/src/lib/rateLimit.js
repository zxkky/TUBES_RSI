const globalStore = globalThis;
if (!globalStore.__mesgoRateLimit) {
  globalStore.__mesgoRateLimit = new Map();
}

const buckets = globalStore.__mesgoRateLimit;

export function checkRateLimit({ scope, key, limit = 5, windowMs = 60_000 }) {
  const now = Date.now();
  const bucketKey = `${scope}:${key}`;
  const cutoff = now - windowMs;
  const timestamps = (buckets.get(bucketKey) || []).filter((ts) => ts > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(bucketKey, timestamps);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(bucketKey, timestamps);
  return { allowed: true, remaining: limit - timestamps.length, retryAfterSec: 0 };
}

export function clearRateLimit(scope, key) {
  buckets.delete(`${scope}:${key}`);
}
