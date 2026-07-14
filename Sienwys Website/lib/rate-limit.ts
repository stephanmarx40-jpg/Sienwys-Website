import "server-only";

export type RateLimitOptions = {
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
};

export interface RateLimitProvider {
  check(key: string, options: RateLimitOptions): Promise<RateLimitResult>;
}

class MemoryRateLimitProvider implements RateLimitProvider {
  private hits = new Map<string, number[]>();

  async check(key: string, options: RateLimitOptions): Promise<RateLimitResult> {
    const now = Date.now();
    const recent = (this.hits.get(key) ?? []).filter((time) => now - time < options.windowMs);
    const allowed = recent.length < options.limit;
    if (allowed) recent.push(now);
    this.hits.set(key, recent);
    const oldest = recent[0] ?? now;
    return {
      allowed,
      remaining: Math.max(0, options.limit - recent.length),
      resetAt: new Date(oldest + options.windowMs)
    };
  }
}

class RedisRateLimitProvider implements RateLimitProvider {
  async check(): Promise<RateLimitResult> {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RATE_LIMIT_PROVIDER=redis requires a configured Redis implementation.");
    }
    throw new Error("Redis rate limiting is configured but REDIS_URL is not available in this environment.");
  }
}

const provider: RateLimitProvider =
  process.env.RATE_LIMIT_PROVIDER === "redis"
    ? new RedisRateLimitProvider()
    : new MemoryRateLimitProvider();

export async function checkRateLimit(key: string, limit = 5, windowMs = 60_000) {
  const result = await provider.check(key, { limit, windowMs });
  return result.allowed;
}

export const memoryRateLimitProviderForTests = MemoryRateLimitProvider;
