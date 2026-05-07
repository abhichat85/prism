import { describe, expect, it, beforeEach, vi } from 'vitest';

beforeEach(() => {
  process.env.RESEND_API_KEY = 'test_key';
  process.env.CONTACT_TO_EMAIL = 'hello@example.com';
  process.env.CONTACT_FROM_EMAIL = 'noreply@example.com';
  vi.resetModules();
  global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ id: 'm1' }) }) as unknown as typeof global.fetch;
});

describe('/api/contact', () => {
  it('rejects missing fields', async () => {
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      body: JSON.stringify({ name: '', email: '', message: '' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('submits valid contact data', async () => {
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Jane', email: 'j@x.com', message: 'Hi' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(global.fetch).toHaveBeenCalledOnce();
  });

  it('returns 500 if RESEND_API_KEY is missing', async () => {
    delete process.env.RESEND_API_KEY;
    vi.resetModules();
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'a@b.c', message: 'msg' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(500);
  });
});
