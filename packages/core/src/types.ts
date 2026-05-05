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
  id: number | string;
  slug: string;
  tenant: number | string | { id: number | string };
  _status?: 'draft' | 'published';
  reviewStatus?: 'draft' | 'in_review' | 'approved';
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post extends ContentBase {
  title: string;
  excerpt?: string;
  author: number | string | { id: number | string; name?: string };
  tags?: Array<number | string | { id: number | string }>;
  featuredImage?: number | string | { id: number | string; url?: string };
  readingTime?: number;
}

export interface Newsletter extends ContentBase {
  subject: string;
  preheader?: string;
  author?: number | string | { id: number | string };
  tags?: Array<number | string | { id: number | string }>;
  sentAt?: string;
  recipientCount?: number;
}

export interface CaseStudy extends ContentBase {
  title: string;
  client?: string;
  industry?: string;
  outcome?: string;
  relatedPosts?: Array<number | string | { id: number | string }>;
  featuredImage?: number | string | { id: number | string; url?: string };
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
  tags?: Array<number | string | { id: number | string }>;
}

export interface Page extends ContentBase {
  title: string;
  layout?: unknown[];
}

export interface ContentBrief {
  id: number | string;
  title: string;
  topic: string;
  targetCollection: 'posts' | 'newsletters' | 'case-studies' | 'docs';
  keywords?: Array<{ keyword: string }>;
  targetAudience?: string;
  tone?: 'professional' | 'conversational' | 'technical' | 'storytelling';
  status: 'suggested' | 'approved' | 'dismissed' | 'in_progress' | 'completed' | 'failed';
  source: 'manual' | 'strategy_agent';
  agentJob?: number | string;
  performanceContext?: Record<string, unknown>;
  tenant: number | string | { id: number | string };
  createdAt: string;
  updatedAt: string;
}

export interface AgentJobStep {
  agent: string;
  status: 'pending' | 'running' | 'done' | 'failed' | 'skipped';
  startedAt?: string;
  completedAt?: string;
  outputPreview?: string;
  error?: string;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
}

export interface AgentJob {
  id: number | string;
  contentBrief?: number | string | ContentBrief;
  sourcePost?: number | string | { id: number | string };
  pipeline: 'content' | 'repurpose' | 'translate';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  steps?: AgentJobStep[];
  resultId?: string;
  resultCollection?: string;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  tenant: number | string | { id: number | string };
}

export interface ContentPerformance {
  id: number | string;
  post: number | string | { id: number | string };
  source: string;
  pageViews?: number;
  uniqueVisitors?: number;
  avgTimeOnPage?: number;
  bounceRate?: number;
  conversions?: number;
  measuredAt: string;
  tenant: number | string | { id: number | string };
}
