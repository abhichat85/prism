import { createHmac } from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createWebhookDispatcher } from './webhook-dispatcher';

const mockFetch = vi.fn();
const ORIGINAL_AGENT_WORKER_MODE = process.env.AGENT_WORKER_MODE;

describe('createWebhookDispatcher', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: () => Promise.resolve(''),
    });
    // Skip the embed-document dynamic import branch in tests.
    process.env.AGENT_WORKER_MODE = 'disabled';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (ORIGINAL_AGENT_WORKER_MODE === undefined) {
      delete process.env.AGENT_WORKER_MODE;
    } else {
      process.env.AGENT_WORKER_MODE = ORIGINAL_AGENT_WORKER_MODE;
    }
  });

  const dispatcher = createWebhookDispatcher('posts');

  const makeWebhook = (overrides: Record<string, unknown> = {}) => ({
    id: 'wh1',
    url: 'https://example.com/webhook',
    secret: 'test-secret-123',
    events: ['content.published'],
    enabled: true,
    ...overrides,
  });

  const makeArgs = (
    doc: Record<string, unknown>,
    previousDoc: Record<string, unknown>,
    webhooks: Array<Record<string, unknown>>,
  ) => ({
    doc,
    previousDoc,
    req: {
      payload: {
        find: vi.fn().mockResolvedValue({ docs: webhooks }),
        create: vi.fn().mockResolvedValue({ id: 'd1' }),
        update: vi.fn().mockResolvedValue({}),
      },
    },
    operation: 'update' as const,
    collection: { slug: 'posts' },
  });

  it('fires webhook when _status transitions to published', async () => {
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, [makeWebhook()]) as never);

    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, options] = mockFetch.mock.calls[0]!;
    expect(url).toBe('https://example.com/webhook');
    expect(options.method).toBe('POST');

    // Verify HMAC signature (still sha256=<hex>)
    const body = options.body;
    const expectedSig = `sha256=${createHmac('sha256', 'test-secret-123').update(body).digest('hex')}`;
    expect(options.headers['x-prism-signature']).toBe(expectedSig);

    // Verify payload shape
    const payload = JSON.parse(body);
    expect(payload.event).toBe('content.published');
    expect(payload.collection).toBe('posts');
    expect(payload.doc.id).toBe('p1');
    expect(payload.doc.slug).toBe('hello');
    expect(payload.doc.title).toBe('Hello');
  });

  it('does not fire when _status does not change to published', async () => {
    const doc = { _status: 'draft', tenant: 't1' };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, [makeWebhook()]) as never);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('does not fire when already published (no transition)', async () => {
    const doc = { _status: 'published', tenant: 't1' };
    const previousDoc = { _status: 'published' };

    await dispatcher(makeArgs(doc, previousDoc, [makeWebhook()]) as never);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('skips when tenant has no webhooks configured', async () => {
    const doc = { _status: 'published', tenant: 't1' };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, []) as never);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('fans out to multiple webhooks for the tenant', async () => {
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await dispatcher(
      makeArgs(doc, previousDoc, [
        makeWebhook({ id: 'wh1', url: 'https://a.example.com' }),
        makeWebhook({ id: 'wh2', url: 'https://b.example.com', secret: 'other-secret' }),
      ]) as never,
    );

    expect(mockFetch).toHaveBeenCalledTimes(2);
    const urls = mockFetch.mock.calls.map((c) => c[0]);
    expect(urls).toEqual(expect.arrayContaining(['https://a.example.com', 'https://b.example.com']));
  });

  it('does not throw when fetch fails', async () => {
    mockFetch.mockRejectedValue(new Error('network down'));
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
      dispatcher(makeArgs(doc, previousDoc, [makeWebhook()]) as never),
    ).resolves.not.toThrow();
  });

  it('includes x-prism-event and x-prism-delivery headers', async () => {
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, [makeWebhook()]) as never);

    const headers = mockFetch.mock.calls[0]![1].headers;
    expect(headers['x-prism-event']).toBe('content.published');
    expect(headers['x-prism-delivery']).toBeDefined();
    expect(typeof headers['x-prism-delivery']).toBe('string');
  });

  it('writes a webhook-deliveries record on success', async () => {
    const doc = {
      id: 'p1',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };
    const args = makeArgs(doc, previousDoc, [makeWebhook()]);

    await dispatcher(args as never);

    const create = (args.req.payload as { create: ReturnType<typeof vi.fn> }).create;
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'webhook-deliveries',
        data: expect.objectContaining({
          status: 'delivered',
          responseCode: 200,
          event: 'content.published',
        }),
      }),
    );
  });
});
