import { createHmac } from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createWebhookDispatcher } from './webhook-dispatcher';

const mockFetch = vi.fn();

describe('createWebhookDispatcher', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockResolvedValue({ ok: true, status: 200 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const dispatcher = createWebhookDispatcher('posts');

  const makeTenant = (overrides = {}) => ({
    id: 't1',
    slug: 'einstein-labs',
    webhookUrl: 'https://example.com/webhook',
    webhookSecret: 'test-secret-123',
    ...overrides,
  });

  const makeArgs = (doc: any, previousDoc: any, tenant: any) => ({
    doc,
    previousDoc,
    req: {
      payload: {
        findByID: vi.fn().mockResolvedValue(tenant),
      },
    },
    operation: 'update' as const,
    collection: { slug: 'posts' },
  });

  it('fires webhook when _status transitions to published', async () => {
    const tenant = makeTenant();
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, tenant) as any);

    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, options] = mockFetch.mock.calls[0]!;
    expect(url).toBe('https://example.com/webhook');
    expect(options.method).toBe('POST');

    // Verify HMAC signature
    const body = options.body;
    const expectedSig = `sha256=${createHmac('sha256', 'test-secret-123').update(body).digest('hex')}`;
    expect(options.headers['x-prism-signature']).toBe(expectedSig);

    // Verify payload shape
    const payload = JSON.parse(body);
    expect(payload.event).toBe('content.published');
    expect(payload.collection).toBe('posts');
    expect(payload.tenant).toBe('einstein-labs');
    expect(payload.doc.id).toBe('p1');
    expect(payload.doc.slug).toBe('hello');
    expect(payload.doc.title).toBe('Hello');
  });

  it('does not fire when _status does not change to published', async () => {
    const doc = { _status: 'draft', tenant: 't1' };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, makeTenant()) as any);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('does not fire when already published (no transition)', async () => {
    const doc = { _status: 'published', tenant: 't1' };
    const previousDoc = { _status: 'published' };

    await dispatcher(makeArgs(doc, previousDoc, makeTenant()) as any);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('skips when tenant has no webhookUrl', async () => {
    const tenant = makeTenant({ webhookUrl: '' });
    const doc = { _status: 'published', tenant: 't1' };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, tenant) as any);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('does not throw when fetch fails', async () => {
    mockFetch.mockRejectedValue(new Error('network down'));
    const tenant = makeTenant();
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await expect(
      dispatcher(makeArgs(doc, previousDoc, tenant) as any),
    ).resolves.not.toThrow();
  });

  it('includes x-prism-event and x-prism-delivery headers', async () => {
    const tenant = makeTenant();
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, tenant) as any);

    const headers = mockFetch.mock.calls[0]![1].headers;
    expect(headers['x-prism-event']).toBe('content.published');
    expect(headers['x-prism-delivery']).toBeDefined();
    expect(typeof headers['x-prism-delivery']).toBe('string');
  });
});
