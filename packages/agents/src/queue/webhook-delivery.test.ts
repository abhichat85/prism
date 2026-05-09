import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import {
  executeWebhookDelivery,
  getRetryDelay,
  WebhookDeliveryPayload,
  WEBHOOK_MAX_ATTEMPTS,
} from './webhook-delivery';

describe('webhook-delivery', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  const mockPayload: WebhookDeliveryPayload = {
    webhookUrl: 'https://example.com/webhook',
    webhookSecret: 'secret123',
    event: 'content.published',
    body: '{"test":true}',
    collectionSlug: 'posts',
    docId: 'p1',
    tenantSlug: 'einstein-labs',
    attempt: 1,
  };

  describe('executeWebhookDelivery', () => {
    it('returns success on 200 response', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        status: 200,
      });

      const result = await executeWebhookDelivery(mockPayload);
      expect(result.success).toBe(true);
      expect(result.statusCode).toBe(200);
      expect(result.attempt).toBe(1);
    });

    it('sends correct HMAC signature', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        status: 200,
      });

      await executeWebhookDelivery(mockPayload);

      const call = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0]!;
      const headers = call[1].headers;
      expect(headers['x-prism-signature']).toMatch(/^sha256=[a-f0-9]{64}$/);
      expect(headers['x-prism-event']).toBe('content.published');
      expect(headers['x-prism-delivery']).toBeDefined();
    });

    it('returns failure on non-2xx response', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: false,
        status: 500,
      });

      const result = await executeWebhookDelivery(mockPayload);
      expect(result.success).toBe(false);
      expect(result.statusCode).toBe(500);
    });

    it('handles network errors gracefully', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error('Connection refused'),
      );

      const result = await executeWebhookDelivery(mockPayload);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Connection refused');
    });

    it('tracks attempt number', async () => {
      (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
        ok: true,
        status: 200,
      });

      const result = await executeWebhookDelivery({ ...mockPayload, attempt: 3 });
      expect(result.attempt).toBe(3);
    });
  });

  describe('getRetryDelay', () => {
    it('returns 5s for attempt 1', () => {
      expect(getRetryDelay(1)).toBe(5000);
    });

    it('returns 20s for attempt 2', () => {
      expect(getRetryDelay(2)).toBe(20000);
    });

    it('returns 45s for attempt 3', () => {
      expect(getRetryDelay(3)).toBe(45000);
    });
  });

  describe('WEBHOOK_MAX_ATTEMPTS', () => {
    it('is 3', () => {
      expect(WEBHOOK_MAX_ATTEMPTS).toBe(3);
    });
  });

  describe('WebhookDeliveryPayload schema', () => {
    it('validates correct payload', () => {
      const result = WebhookDeliveryPayload.safeParse(mockPayload);
      expect(result.success).toBe(true);
    });

    it('rejects invalid URL', () => {
      const result = WebhookDeliveryPayload.safeParse({ ...mockPayload, webhookUrl: 'not-a-url' });
      expect(result.success).toBe(false);
    });

    it('defaults attempt to 1', () => {
      const { attempt, ...rest } = mockPayload;
      const result = WebhookDeliveryPayload.parse(rest);
      expect(result.attempt).toBe(1);
    });
  });
});
