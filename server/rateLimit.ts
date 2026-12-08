interface RateLimitBucket {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  allow: (key: string) => boolean;
}

/**
 * Creates a fixed-window per-IP rate limiter.
 */
export function createRateLimiter(maxRequests: number, windowMs: number): RateLimiter {
  const buckets = new Map<string, RateLimitBucket>();

  return {
    allow(key: string): boolean {
      const now = Date.now();
      const existing = buckets.get(key);
      if (!existing || now >= existing.resetAt) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      if (existing.count >= maxRequests) {
        return false;
      }
      existing.count += 1;
      return true;
    },
  };
}
