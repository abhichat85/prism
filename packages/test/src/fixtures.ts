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
