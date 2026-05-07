import { describe, expect, it, beforeEach, vi } from 'vitest';
import { createHmac } from 'node:crypto';

beforeEach(() => {
  process.env.REVALIDATE_SECRET = 'test-secret';
  vi.resetModules();
});

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

describe('/api/revalidate', () => {
  it('rejects requests with no signature', async () => {
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/revalidate', {
      method: 'POST',
      body: JSON.stringify({ collection: 'posts', doc: { slug: 'hi' } }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('accepts a correctly signed payload and revalidates', async () => {
    const body = JSON.stringify({ collection: 'posts', doc: { slug: 'hello' } });
    const sig = `sha256=${createHmac('sha256', 'test-secret').update(body).digest('hex')}`;
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/revalidate', {
      method: 'POST',
      headers: { 'x-prism-signature': sig },
      body,
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.revalidated).toBe(true);
  });
});
