export interface PrismClientOptions {
  baseUrl: string;
  apiKey: string;
  fetch?: typeof globalThis.fetch;
  retry?: RetryOptions;
  cache?: RequestCache;
  signal?: AbortSignal;
}

export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
}

export interface ListResult<T> {
  docs: T[];
  totalDocs: number;
  page: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface ListQuery {
  limit?: number;
  page?: number;
  sort?: string;
  where?: Record<string, unknown>;
  depth?: number;
  draft?: boolean;
}

// Minimal Post shape — full type comes from @prism/types when collection ships
export interface PostStub {
  id: string;
  title: string;
  slug: string;
  tenant: string | { id: string };
}
