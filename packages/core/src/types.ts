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

/** Base fields shared by all content collections */
interface ContentBase {
  id: string;
  slug: string;
  tenant: string | { id: string };
  _status?: 'draft' | 'published';
  reviewStatus?: 'draft' | 'in_review' | 'approved';
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post extends ContentBase {
  title: string;
  excerpt?: string;
  author: string | { id: string; name?: string };
  tags?: Array<string | { id: string }>;
  featuredImage?: string | { id: string; url?: string };
  readingTime?: number;
}

export interface Newsletter extends ContentBase {
  subject: string;
  preheader?: string;
  author?: string | { id: string };
  tags?: Array<string | { id: string }>;
  sentAt?: string;
  recipientCount?: number;
}

export interface CaseStudy extends ContentBase {
  title: string;
  client?: string;
  industry?: string;
  outcome?: string;
  relatedPosts?: Array<string | { id: string }>;
  featuredImage?: string | { id: string; url?: string };
}

export interface Doc extends ContentBase {
  title: string;
  section?: string;
  order?: number;
  versionTag?: string;
}

export interface Snippet extends ContentBase {
  title: string;
  language: string;
  code: string;
  description?: string;
  tags?: Array<string | { id: string }>;
}

export interface Page extends ContentBase {
  title: string;
  layout?: unknown[];
}
