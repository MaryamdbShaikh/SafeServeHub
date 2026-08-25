type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const store = new Map<string, RateLimitEntry>();

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  retryAfter: number;
};

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();

  const existing = store.get(key);

  // No previous requests or window expired
  if (!existing || now >= existing.resetAt) {
    store.set(key, {
      count: 1,
      resetAt: now + windowMs,
    });

    return {
      success: true,
      remaining: limit - 1,
      retryAfter: 0,
    };
  }

  // Limit exceeded
  if (existing.count >= limit) {
    return {
      success: false,
      remaining: 0,
      retryAfter: Math.ceil(
        (existing.resetAt - now) / 1000
      ),
    };
  }

  existing.count += 1;

  store.set(key, existing);

  return {
    success: true,
    remaining: Math.max(
      0,
      limit - existing.count
    ),
    retryAfter: 0,
  };
}