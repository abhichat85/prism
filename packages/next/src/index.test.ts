import { describe, expect, it } from 'vitest';
import { createRevalidateHandler, revalidateContent } from './index';

describe('@prism/next', () => {
  describe('createRevalidateHandler', () => {
    it('returns 401 for missing signature', async () => {
      const handler = createRevalidateHandler('secret');
      const result = await handler({
        headers: { get: () => null },
        json: async () => ({}),
      });
      expect(result.status).toBe(401);
      expect(result.body.error).toBe('Missing signature');
    });

    it('returns 401 for invalid signature', async () => {
      const handler = createRevalidateHandler('secret');
      const result = await handler({
        headers: { get: () => 'sha256=invalid' },
        json: async () => ({ test: true }),
      });
      expect(result.status).toBe(401);
      expect(result.body.error).toBe('Invalid signature');
    });

    it('returns 200 with valid signature', async () => {
      const { createHmac } = await import('node:crypto');
      const secret = 'test-secret';
      const body = { event: 'content.published', collection: 'posts', doc: { slug: 'hello' } };
      const bodyStr = JSON.stringify(body);
      const sig = `sha256=${createHmac('sha256', secret).update(bodyStr).digest('hex')}`;

      const handler = createRevalidateHandler(secret);
      const result = await handler({
        headers: { get: (name: string) => name === 'x-prism-signature' ? sig : null },
        json: async () => body,
      });
      expect(result.status).toBe(200);
      expect(result.body.revalidated).toBe(true);
      expect(result.body.slug).toBe('hello');
    });
  });

  describe('revalidateContent', () => {
    it('is exported as a function', () => {
      expect(typeof revalidateContent).toBe('function');
    });
  });
});
