import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { ResendService } from './resend-service';

describe('ResendService', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  function mockFetch(status: number, body: unknown) {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
      text: async () => JSON.stringify(body),
    });
  }

  it('sends email with correct headers and body', async () => {
    mockFetch(200, { id: 'email-123' });
    const service = new ResendService({
      apiKey: 'test-key',
      fromEmail: 'hello@prism.dev',
      fromName: 'Prism',
    });

    const result = await service.send({
      from: 'Prism <hello@prism.dev>',
      to: ['user@example.com'],
      subject: 'Test',
      html: '<p>Hello</p>',
    });

    expect(result).toEqual({ id: 'email-123', success: true });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://api.resend.com/emails',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-key',
        }),
      }),
    );
  });

  it('throws on API error', async () => {
    mockFetch(400, { message: 'Invalid' });
    const service = new ResendService({ apiKey: 'x', fromEmail: 'a@b.com' });

    await expect(
      service.send({ from: 'x', to: ['y@z.com'], subject: 's', html: 'h' }),
    ).rejects.toThrow(/Resend API error \(400\)/);
  });

  it('formats from address correctly', () => {
    const service = new ResendService({
      apiKey: 'x',
      fromEmail: 'news@prism.dev',
      fromName: 'PRISM News',
    });
    expect(service.from).toBe('PRISM News <news@prism.dev>');
  });

  it('sendBatch handles batches of 100', async () => {
    mockFetch(200, { id: 'batch-1' });
    const service = new ResendService({ apiKey: 'x', fromEmail: 'a@b.com' });
    const recipients = Array.from({ length: 250 }, (_, i) => `user${i}@test.com`);

    const result = await service.sendBatch(recipients, 'Subject', '<p>Hi</p>');

    expect(result.sent).toBe(250);
    expect(result.failed).toBe(0);
    expect(result.ids).toHaveLength(3); // 100 + 100 + 50
    expect(globalThis.fetch).toHaveBeenCalledTimes(3);
  });

  it('sendBatch counts failures per batch', async () => {
    let callCount = 0;
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockImplementation(async () => {
      callCount++;
      if (callCount === 2) {
        return { ok: false, status: 500, text: async () => 'error', json: async () => ({}) };
      }
      return { ok: true, status: 200, json: async () => ({ id: `id-${callCount}` }), text: async () => '' };
    });
    const service = new ResendService({ apiKey: 'x', fromEmail: 'a@b.com' });
    const recipients = Array.from({ length: 250 }, (_, i) => `user${i}@test.com`);

    const result = await service.sendBatch(recipients, 'Subject', '<p>Hi</p>');

    expect(result.failed).toBe(100); // second batch of 100 failed
    expect(result.sent).toBe(150);
  });

  it('appends unsubscribe link when provided', async () => {
    mockFetch(200, { id: 'email-unsub' });
    const service = new ResendService({ apiKey: 'x', fromEmail: 'a@b.com' });

    await service.sendBatch(['u@t.com'], 'Subject', '<p>Hi</p>', {
      unsubscribeUrl: 'https://prism.dev/unsubscribe?token=abc',
    });

    const call = (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls[0]!;
    const body = JSON.parse(call[1].body);
    expect(body.html).toContain('Unsubscribe');
    expect(body.headers['List-Unsubscribe']).toContain('token=abc');
  });
});
