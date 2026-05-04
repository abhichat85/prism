import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createPrismClient } from './client';
import { PrismApiError, PrismAuthError } from './errors';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const mockPost = {
  id: 'p1',
  title: 'Hello',
  slug: 'hello',
  tenant: 't1',
};

describe('createPrismClient', () => {
  it('lists posts via REST', async () => {
    server.use(
      http.get('https://cms.test/api/posts', ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('limit')).toBe('10');
        expect(request.headers.get('x-prism-api-key')).toBe('prk_test');
        return HttpResponse.json({
          docs: [mockPost],
          totalDocs: 1,
          page: 1,
          totalPages: 1,
        });
      }),
    );

    const client = createPrismClient({
      baseUrl: 'https://cms.test',
      apiKey: 'prk_test',
    });
    const result = await client.posts.list({ limit: 10 });

    expect(result.docs).toHaveLength(1);
    expect(result.docs[0]?.title).toBe('Hello');
  });

  it('fetches a single post by slug', async () => {
    server.use(
      http.get('https://cms.test/api/posts', ({ request }) => {
        const url = new URL(request.url);
        const where = url.searchParams.get('where[slug][equals]');
        expect(where).toBe('hello');
        return HttpResponse.json({
          docs: [mockPost],
          totalDocs: 1,
          page: 1,
          totalPages: 1,
        });
      }),
    );

    const client = createPrismClient({
      baseUrl: 'https://cms.test',
      apiKey: 'prk_test',
    });
    const post = await client.posts.bySlug('hello');

    expect(post?.slug).toBe('hello');
  });

  it('throws PrismAuthError on 401', async () => {
    server.use(
      http.get('https://cms.test/api/posts', () =>
        HttpResponse.json({ error: 'Unauthorized' }, { status: 401 }),
      ),
    );

    const client = createPrismClient({
      baseUrl: 'https://cms.test',
      apiKey: 'invalid',
    });
    await expect(client.posts.list()).rejects.toBeInstanceOf(PrismAuthError);
  });

  it('throws PrismApiError on 500 (final attempt)', async () => {
    server.use(
      http.get('https://cms.test/api/posts', () =>
        HttpResponse.json({ error: 'boom' }, { status: 500 }),
      ),
    );

    const client = createPrismClient({
      baseUrl: 'https://cms.test',
      apiKey: 'prk_test',
      retry: { maxAttempts: 1, baseDelayMs: 10 },
    });
    await expect(client.posts.list()).rejects.toBeInstanceOf(PrismApiError);
  });

  it('retries on transient 5xx (max 2 retries)', async () => {
    let calls = 0;
    server.use(
      http.get('https://cms.test/api/posts', () => {
        calls += 1;
        if (calls < 3)
          return HttpResponse.json({ error: 'boom' }, { status: 503 });
        return HttpResponse.json({
          docs: [mockPost],
          totalDocs: 1,
          page: 1,
          totalPages: 1,
        });
      }),
    );

    const client = createPrismClient({
      baseUrl: 'https://cms.test',
      apiKey: 'prk_test',
      retry: { maxAttempts: 3, baseDelayMs: 10 },
    });
    const result = await client.posts.list();
    expect(calls).toBe(3);
    expect(result.docs).toHaveLength(1);
  });
});
