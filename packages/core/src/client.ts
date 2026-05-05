import { PrismApiError, PrismAuthError, PrismNetworkError } from './errors';
import type {
  AgentJob,
  CaseStudy,
  ContentBrief,
  ContentPerformance,
  Doc,
  ListQuery,
  ListResult,
  Newsletter,
  Page,
  Post,
  PrismClientOptions,
  RetryOptions,
  Snippet,
} from './types';

const DEFAULT_RETRY: RetryOptions = { maxAttempts: 3, baseDelayMs: 200 };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const isRetryableStatus = (status: number) => status >= 500 || status === 408 || status === 429;

const buildSearchParams = (query: ListQuery | undefined): string => {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.limit !== undefined) params.set('limit', String(query.limit));
  if (query.page !== undefined) params.set('page', String(query.page));
  if (query.sort) params.set('sort', query.sort);
  if (query.depth !== undefined) params.set('depth', String(query.depth));
  if (query.draft) params.set('draft', 'true');
  if (query.where) {
    for (const [field, condition] of Object.entries(query.where)) {
      if (typeof condition === 'object' && condition !== null) {
        for (const [op, value] of Object.entries(condition as Record<string, unknown>)) {
          params.set(`where[${field}][${op}]`, String(value));
        }
      } else {
        params.set(`where[${field}][equals]`, String(condition));
      }
    }
  }
  const s = params.toString();
  return s ? `?${s}` : '';
};

export const createPrismClient = (options: PrismClientOptions) => {
  const fetchFn = options.fetch ?? globalThis.fetch.bind(globalThis);
  const retry = { ...DEFAULT_RETRY, ...options.retry };

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const url = `${options.baseUrl.replace(/\/$/, '')}${path}`;
    let lastError: unknown;

    for (let attempt = 1; attempt <= retry.maxAttempts; attempt++) {
      try {
        const res = await fetchFn(url, {
          ...init,
          headers: {
            'content-type': 'application/json',
            'x-prism-api-key': options.apiKey,
            ...(init.headers ?? {}),
          },
          cache: options.cache,
          signal: options.signal,
        });

        if (res.ok) {
          return (await res.json()) as T;
        }

        const body = await res.json().catch(() => ({}));

        if (res.status === 401 || res.status === 403) {
          throw new PrismAuthError(`PRISM auth failed: ${res.status}`, body);
        }

        if (isRetryableStatus(res.status) && attempt < retry.maxAttempts) {
          await sleep(retry.baseDelayMs * 2 ** (attempt - 1));
          continue;
        }

        throw new PrismApiError(`PRISM request failed: ${res.status}`, res.status, body);
      } catch (err) {
        if (err instanceof PrismApiError) throw err;
        lastError = err;
        if (attempt < retry.maxAttempts) {
          await sleep(retry.baseDelayMs * 2 ** (attempt - 1));
          continue;
        }
      }
    }

    throw new PrismNetworkError('PRISM network error after retries', lastError);
  }

  return {
    posts: {
      list: (query?: ListQuery) =>
        request<ListResult<Post>>(`/api/posts${buildSearchParams(query)}`),
      bySlug: async (slug: string) => {
        const result = await request<ListResult<Post>>(
          `/api/posts${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
        );
        return result.docs[0] ?? null;
      },
      byId: (id: string) => request<Post>(`/api/posts/${encodeURIComponent(id)}`),
    },

    newsletters: {
      list: (query?: ListQuery) =>
        request<ListResult<Newsletter>>(`/api/newsletters${buildSearchParams(query)}`),
      bySlug: async (slug: string) => {
        const result = await request<ListResult<Newsletter>>(
          `/api/newsletters${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
        );
        return result.docs[0] ?? null;
      },
      byId: (id: string) => request<Newsletter>(`/api/newsletters/${encodeURIComponent(id)}`),
    },

    caseStudies: {
      list: (query?: ListQuery) =>
        request<ListResult<CaseStudy>>(`/api/case-studies${buildSearchParams(query)}`),
      bySlug: async (slug: string) => {
        const result = await request<ListResult<CaseStudy>>(
          `/api/case-studies${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
        );
        return result.docs[0] ?? null;
      },
      byId: (id: string) => request<CaseStudy>(`/api/case-studies/${encodeURIComponent(id)}`),
    },

    docs: {
      list: (query?: ListQuery) => request<ListResult<Doc>>(`/api/docs${buildSearchParams(query)}`),
      bySlug: async (slug: string) => {
        const result = await request<ListResult<Doc>>(
          `/api/docs${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
        );
        return result.docs[0] ?? null;
      },
      byId: (id: string) => request<Doc>(`/api/docs/${encodeURIComponent(id)}`),
    },

    snippets: {
      list: (query?: ListQuery) =>
        request<ListResult<Snippet>>(`/api/snippets${buildSearchParams(query)}`),
      bySlug: async (slug: string) => {
        const result = await request<ListResult<Snippet>>(
          `/api/snippets${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
        );
        return result.docs[0] ?? null;
      },
      byId: (id: string) => request<Snippet>(`/api/snippets/${encodeURIComponent(id)}`),
    },

    pages: {
      list: (query?: ListQuery) =>
        request<ListResult<Page>>(`/api/pages${buildSearchParams(query)}`),
      bySlug: async (slug: string) => {
        const result = await request<ListResult<Page>>(
          `/api/pages${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
        );
        return result.docs[0] ?? null;
      },
      byId: (id: string) => request<Page>(`/api/pages/${encodeURIComponent(id)}`),
    },

    tags: {
      list: (query?: ListQuery) =>
        request<ListResult<unknown>>(`/api/tags${buildSearchParams(query)}`),
    },

    media: {
      list: (query?: ListQuery) =>
        request<ListResult<unknown>>(`/api/media${buildSearchParams(query)}`),
    },

    tenants: {
      list: (query?: ListQuery) =>
        request<ListResult<unknown>>(`/api/tenants${buildSearchParams(query)}`),
    },

    contentBriefs: {
      list: (query?: ListQuery) =>
        request<ListResult<ContentBrief>>(`/api/content-briefs${buildSearchParams(query)}`),
      bySlug: async (slug: string) => {
        const result = await request<ListResult<ContentBrief>>(
          `/api/content-briefs${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
        );
        return result.docs[0] ?? null;
      },
      byId: (id: string) => request<ContentBrief>(`/api/content-briefs/${encodeURIComponent(id)}`),
    },

    agents: {
      triggerContent: (briefId: string) =>
        request<{ jobId: string }>('/api/agents/content/trigger', {
          method: 'POST',
          body: JSON.stringify({ briefId }),
        }),
      triggerRepurpose: (postId: string) =>
        request<{ jobId: string }>('/api/agents/repurpose/trigger', {
          method: 'POST',
          body: JSON.stringify({ postId }),
        }),
      triggerTranslate: (postId: string, languages?: string[]) =>
        request<{ jobId: string }>('/api/agents/translate/trigger', {
          method: 'POST',
          body: JSON.stringify({ postId, languages }),
        }),
      job: (id: string) => request<AgentJob>(`/api/agents/jobs/${encodeURIComponent(id)}`),
      triggerStrategy: (tenantId?: string) =>
        request<{ jobId: string }>('/api/agents/strategy/scan', {
          method: 'POST',
          body: JSON.stringify(tenantId ? { tenantId } : {}),
        }),
    },

    contentPerformance: {
      list: (query?: ListQuery) =>
        request<ListResult<ContentPerformance>>(
          `/api/content-performance${buildSearchParams(query)}`,
        ),
      sendWebhook: (data: {
        postId: string | number;
        measuredAt: string;
        source?: string;
        pageViews?: number;
        uniqueVisitors?: number;
        avgTimeOnPage?: number;
        bounceRate?: number;
        conversions?: number;
      }) =>
        request<{ ok: true }>('/api/analytics-webhook', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
    },

    raw: <T>(path: string, init?: RequestInit) => request<T>(path, init),
  };
};

export type PrismClient = ReturnType<typeof createPrismClient>;
