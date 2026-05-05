/**
 * Sliding-window rate limiter for PRISM API routes.
 *
 * Uses in-memory storage (suitable for single-instance deployments).
 * For multi-instance production, swap the store for Redis/Upstash.
 *
 * Rate limit is per API key (tenant-scoped). Different limits for
 * read keys vs agent keys.
 */

export interface RateLimitConfig {
  /** Max requests per window */
  maxRequests: number;
  /** Window size in milliseconds */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number; // Unix timestamp (seconds)
}

interface WindowEntry {
  count: number;
  startedAt: number;
}

/** Default limits */
export const RATE_LIMITS = {
  read: { maxRequests: 100, windowMs: 60_000 } as RateLimitConfig,   // 100 req/min
  agent: { maxRequests: 30, windowMs: 60_000 } as RateLimitConfig,   // 30 req/min
} as const;

/**
 * In-memory sliding window store.
 * Keys are API keys; values track request counts per window.
 */
const store = new Map<string, WindowEntry>();

/** Cleanup stale entries every 5 minutes */
let lastCleanup = Date.now();
const CLEANUP_INTERVAL_MS = 300_000;

function cleanup(now: number): void {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, entry] of store) {
    // Remove entries whose window has fully expired
    if (now - entry.startedAt > RATE_LIMITS.read.windowMs * 2) {
      store.delete(key);
    }
  }
}

/**
 * Check rate limit for a given key.
 * Returns whether the request is allowed and standard rate limit info.
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig = RATE_LIMITS.read,
  now: number = Date.now(),
): RateLimitResult {
  cleanup(now);

  const entry = store.get(key);
  const windowStart = now - config.windowMs;

  if (!entry || entry.startedAt < windowStart) {
    // Start a new window
    store.set(key, { count: 1, startedAt: now });
    return {
      allowed: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - 1,
      resetAt: Math.ceil((now + config.windowMs) / 1000),
    };
  }

  // Within current window
  entry.count += 1;
  const remaining = Math.max(0, config.maxRequests - entry.count);
  const resetAt = Math.ceil((entry.startedAt + config.windowMs) / 1000);

  if (entry.count > config.maxRequests) {
    return { allowed: false, limit: config.maxRequests, remaining: 0, resetAt };
  }

  return { allowed: true, limit: config.maxRequests, remaining, resetAt };
}

/**
 * Generate standard rate limit headers.
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(result.resetAt),
  };
}

/**
 * Create a 429 response with rate limit headers.
 */
export function rateLimitExceededResponse(result: RateLimitResult): Response {
  return new Response(
    JSON.stringify({
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Try again after ${new Date(result.resetAt * 1000).toISOString()}.`,
      retryAfter: result.resetAt - Math.floor(Date.now() / 1000),
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(result.resetAt - Math.floor(Date.now() / 1000)),
        ...rateLimitHeaders(result),
      },
    },
  );
}

/**
 * Reset the rate limit store (for testing).
 */
export function resetRateLimitStore(): void {
  store.clear();
  lastCleanup = Date.now();
}
