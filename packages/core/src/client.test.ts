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

describe('Phase 2 resource accessors', () => {
  const mockDoc = { id: 'n1', slug: 'weekly-1', subject: 'Weekly', tenant: 't1' };

  it('lists newsletters', async () => {
    server.use(
      http.get('https://cms.test/api/newsletters', () =>
        HttpResponse.json({ docs: [mockDoc], totalDocs: 1, page: 1, totalPages: 1 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.newsletters.list();
    expect(result.docs).toHaveLength(1);
  });

  it('maps caseStudies to /api/case-studies URL', async () => {
    server.use(
      http.get('https://cms.test/api/case-studies', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.caseStudies.list();
    expect(result.docs).toHaveLength(0);
  });

  it('fetches docs by slug', async () => {
    const mockDocItem = { id: 'd1', slug: 'getting-started', title: 'Getting Started', tenant: 't1' };
    server.use(
      http.get('https://cms.test/api/docs', () =>
        HttpResponse.json({ docs: [mockDocItem], totalDocs: 1, page: 1, totalPages: 1 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const doc = await client.docs.bySlug('getting-started');
    expect(doc?.slug).toBe('getting-started');
  });

  it('lists snippets', async () => {
    server.use(
      http.get('https://cms.test/api/snippets', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.snippets.list();
    expect(result.docs).toHaveLength(0);
  });

  it('lists pages', async () => {
    server.use(
      http.get('https://cms.test/api/pages', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.pages.list();
    expect(result.docs).toHaveLength(0);
  });
});

describe('Phase 3 — agents and content briefs', () => {
  it('triggers content pipeline', async () => {
    server.use(
      http.post('https://cms.test/api/agents/content/trigger', async ({ request }) => {
        const body = (await request.json()) as { briefId: string };
        expect(body.briefId).toBe('brief-1');
        return HttpResponse.json({ jobId: 'job-1' }, { status: 202 });
      }),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.agents.triggerContent('brief-1');
    expect(result.jobId).toBe('job-1');
  });

  it('polls a job by id', async () => {
    server.use(
      http.get('https://cms.test/api/agents/jobs/job-1', () =>
        HttpResponse.json({ id: 'job-1', pipeline: 'content', status: 'running', steps: [] }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const job = await client.agents.job('job-1');
    expect(job.status).toBe('running');
  });

  it('lists content briefs', async () => {
    server.use(
      http.get('https://cms.test/api/content-briefs', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.contentBriefs.list();
    expect(result.docs).toHaveLength(0);
  });

  it('sends an analytics webhook', async () => {
    server.use(
      http.post('https://cms.test/api/analytics-webhook', async ({ request }) => {
        const body = (await request.json()) as { postId: string; pageViews: number };
        expect(body.postId).toBe('p1');
        expect(body.pageViews).toBe(100);
        return HttpResponse.json({ ok: true });
      }),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.contentPerformance.sendWebhook({
      postId: 'p1',
      measuredAt: '2026-05-05T00:00:00Z',
      pageViews: 100,
    });
    expect(result.ok).toBe(true);
  });
});
