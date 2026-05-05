import { afterEach, describe, expect, it } from 'vitest';
import {
  checkRateLimit,
  RATE_LIMITS,
  rateLimitExceededResponse,
  rateLimitHeaders,
  resetRateLimitStore,
  type RateLimitConfig,
} from './rate-limiter';

describe('rate-limiter', () => {
  afterEach(() => {
    resetRateLimitStore();
  });

  describe('checkRateLimit', () => {
    const config: RateLimitConfig = { maxRequests: 5, windowMs: 10_000 };

    it('allows first request', () => {
      const result = checkRateLimit('key-1', config, 1000);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4);
      expect(result.limit).toBe(5);
    });

    it('decrements remaining on each request', () => {
      const now = 1000;
      checkRateLimit('key-2', config, now);
      checkRateLimit('key-2', config, now + 100);
      const result = checkRateLimit('key-2', config, now + 200);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(2);
    });

    it('blocks after max requests exceeded', () => {
      const now = 1000;
      for (let i = 0; i < 5; i++) {
        checkRateLimit('key-3', config, now + i);
      }
      const result = checkRateLimit('key-3', config, now + 100);
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it('resets after window expires', () => {
      const now = 1000;
      for (let i = 0; i < 5; i++) {
        checkRateLimit('key-4', config, now + i);
      }
      // Blocked within window
      expect(checkRateLimit('key-4', config, now + 100).allowed).toBe(false);
      // Allowed after window expires
      const afterWindow = now + config.windowMs + 1;
      const result = checkRateLimit('key-4', config, afterWindow);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4);
    });

    it('isolates keys from each other', () => {
      const now = 1000;
      for (let i = 0; i < 5; i++) {
        checkRateLimit('key-a', config, now + i);
      }
      expect(checkRateLimit('key-a', config, now + 100).allowed).toBe(false);
      expect(checkRateLimit('key-b', config, now + 100).allowed).toBe(true);
    });

    it('uses default config when none provided', () => {
      const result = checkRateLimit('key-default');
      expect(result.limit).toBe(RATE_LIMITS.read.maxRequests);
    });
  });

  describe('rateLimitHeaders', () => {
    it('returns standard rate limit headers', () => {
      const headers = rateLimitHeaders({
        allowed: true,
        limit: 100,
        remaining: 95,
        resetAt: 1700000000,
      });
      expect(headers['X-RateLimit-Limit']).toBe('100');
      expect(headers['X-RateLimit-Remaining']).toBe('95');
      expect(headers['X-RateLimit-Reset']).toBe('1700000000');
    });
  });

  describe('rateLimitExceededResponse', () => {
    it('returns 429 response', async () => {
      const result = {
        allowed: false,
        limit: 30,
        remaining: 0,
        resetAt: Math.floor(Date.now() / 1000) + 60,
      };
      const response = rateLimitExceededResponse(result);
      expect(response.status).toBe(429);

      const body = await response.json();
      expect(body.error).toBe('Too Many Requests');
      expect(body.retryAfter).toBeGreaterThan(0);
      expect(response.headers.get('Retry-After')).toBeDefined();
      expect(response.headers.get('X-RateLimit-Limit')).toBe('30');
    });
  });

  describe('cleanup', () => {
    it('does not lose entries within cleanup interval', () => {
      const config: RateLimitConfig = { maxRequests: 3, windowMs: 1000 };
      const now = 1000;
      checkRateLimit('clean-1', config, now);
      checkRateLimit('clean-1', config, now + 500);
      const result = checkRateLimit('clean-1', config, now + 800);
      expect(result.remaining).toBe(0); // 3 used of 3
    });
  });
});
