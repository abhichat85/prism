export const mockTenant = {
  id: 'tenant-1',
  slug: 'einstein-labs',
  name: 'Einstein Labs',
  domain: 'einsteinlabs.ai',
  brandColor: '#a78bfa',
  apiKey: 'prk_mock_einstein',
  agentApiKey: 'prag_mock_einstein',
  autoPublishPolicy: 'review_required' as const,
};

export const mockAuthor = {
  id: 'author-1',
  email: 'admin@example.com',
  name: 'Test Admin',
  role: 'admin' as const,
  isAiAgent: false,
};

export const mockPost = {
  id: 'post-1',
  title: 'Hello PRISM',
  slug: 'hello-prism',
  tenant: 'tenant-1',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  author: 'author-1',
  readingTime: 3,
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockTag = {
  id: 'tag-1',
  label: 'AI',
  slug: 'ai',
  color: '#a78bfa',
};

export const mockMedia = {
  id: 'media-1',
  filename: 'cover.webp',
  mimeType: 'image/webp',
  altText: 'Test cover',
  url: 'https://media.example.com/cover.webp',
};

export const mockNewsletter = {
  id: 'newsletter-1',
  subject: 'PRISM Weekly #1',
  slug: 'prism-weekly-1',
  tenant: 'tenant-1',
  preheader: 'This week in AI content',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockCaseStudy = {
  id: 'case-study-1',
  title: 'Einstein Labs Scales Content 10x',
  slug: 'einstein-labs-scales-content',
  tenant: 'tenant-1',
  client: 'Einstein Labs',
  industry: 'AI/ML',
  outcome: '10x content output with 50% less editorial time',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockDoc = {
  id: 'doc-1',
  title: 'Getting Started',
  slug: 'getting-started',
  tenant: 'tenant-1',
  section: 'Introduction',
  order: 0,
  versionTag: 'v1.0',
  _status: 'published' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockSnippet = {
  id: 'snippet-1',
  title: 'Create PRISM Client',
  slug: 'create-prism-client',
  tenant: 'tenant-1',
  language: 'typescript',
  code: "import { createPrismClient } from '@prism/core';",
  description: 'Initialize the PRISM SDK client.',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockPage = {
  id: 'page-1',
  title: 'About',
  slug: 'about',
  tenant: 'tenant-1',
  layout: [{ blockType: 'hero', heading: 'About Us' }],
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockContentBrief = {
  id: 'brief-1',
  title: 'AI in B2B SaaS',
  topic: 'How AI is transforming B2B SaaS workflows',
  targetCollection: 'posts' as const,
  keywords: [{ keyword: 'ai' }, { keyword: 'saas' }],
  targetAudience: 'B2B SaaS founders',
  tone: 'professional' as const,
  status: 'approved' as const,
  source: 'manual' as const,
  tenant: 'tenant-1',
  createdAt: '2026-05-05T10:00:00.000Z',
  updatedAt: '2026-05-05T10:00:00.000Z',
};

export const mockAgentJob = {
  id: 'job-1',
  contentBrief: 'brief-1',
  pipeline: 'content' as const,
  status: 'completed' as const,
  steps: [
    {
      agent: 'research',
      status: 'done' as const,
      model: 'anthropic/claude-haiku-4-5',
      tokensIn: 50,
      tokensOut: 200,
    },
    {
      agent: 'writer',
      status: 'done' as const,
      model: 'anthropic/claude-sonnet-4-6',
      tokensIn: 100,
      tokensOut: 800,
    },
    { agent: 'editor', status: 'done' as const },
    { agent: 'brandVoice', status: 'done' as const },
    { agent: 'factCheck', status: 'done' as const },
    { agent: 'seo', status: 'done' as const },
    { agent: 'headline', status: 'done' as const },
    { agent: 'image', status: 'done' as const },
  ],
  resultId: 'post-new-1',
  resultCollection: 'posts',
  startedAt: '2026-05-05T10:01:00.000Z',
  completedAt: '2026-05-05T10:05:00.000Z',
  tenant: 'tenant-1',
};

export const mockContentPerformance = {
  id: 'perf-1',
  post: 'post-1',
  source: 'plausible',
  pageViews: 1200,
  uniqueVisitors: 800,
  avgTimeOnPage: 120,
  bounceRate: 38.5,
  conversions: 12,
  measuredAt: '2026-05-05T00:00:00.000Z',
  tenant: 'tenant-1',
};
