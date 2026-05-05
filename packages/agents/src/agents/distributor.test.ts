import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { distribute, splitIntoTweets } from './distributor';

describe('distributor', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  describe('splitIntoTweets', () => {
    it('returns single tweet for short content', () => {
      expect(splitIntoTweets('Hello world')).toEqual(['Hello world']);
    });

    it('splits at sentence boundaries', () => {
      const content = 'First sentence. ' + 'A'.repeat(270) + '.';
      const tweets = splitIntoTweets(content);
      expect(tweets.length).toBeGreaterThanOrEqual(2);
      for (const tweet of tweets) {
        expect(tweet.length).toBeLessThanOrEqual(280);
      }
    });

    it('handles exactly 280 chars', () => {
      const content = 'A'.repeat(280);
      expect(splitIntoTweets(content)).toEqual([content]);
    });

    it('hard-splits sentences longer than 280 chars', () => {
      const content = 'A'.repeat(600);
      const tweets = splitIntoTweets(content);
      expect(tweets.length).toBeGreaterThan(1);
    });
  });

  describe('distribute', () => {
    it('posts to LinkedIn successfully', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => ({ id: 'urn:li:share:12345' }),
      });

      const result = await distribute({
        content: 'Check out our latest post!',
        platform: 'linkedin',
        credentials: { accessToken: 'token', organizationId: 'org123' },
      });

      expect(result.externalId).toBe('urn:li:share:12345');
      expect(result.externalUrl).toContain('linkedin.com');
      expect(result.platform).toBe('linkedin');
    });

    it('posts to Twitter successfully', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => ({ data: { id: '999888777' } }),
      });

      const result = await distribute({
        content: 'Short tweet',
        platform: 'twitter',
        credentials: { accessToken: 'token', userId: 'user1' },
      });

      expect(result.externalId).toBe('999888777');
      expect(result.externalUrl).toContain('x.com');
    });

    it('throws on LinkedIn API error', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: false,
        status: 403,
        text: async () => 'Forbidden',
      });

      await expect(
        distribute({
          content: 'test',
          platform: 'linkedin',
          credentials: { accessToken: 'bad', organizationId: 'org' },
        }),
      ).rejects.toThrow(/LinkedIn API error/);
    });

    it('throws for unimplemented platforms', async () => {
      await expect(
        distribute({
          content: 'test',
          platform: 'bluesky',
          credentials: { accessToken: 'x' },
        }),
      ).rejects.toThrow(/not yet implemented/);
    });
  });
});
