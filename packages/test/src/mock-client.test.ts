import { describe, expect, it } from 'vitest';
import {
  mockCaseStudy,
  mockDoc,
  mockNewsletter,
  mockPage,
  mockPost,
  mockSnippet,
  mockTenant,
} from './fixtures';
import { createMockPrismClient } from './mock-client';

describe('createMockPrismClient', () => {
  it('returns seeded posts', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    const result = await client.posts.list();
    expect(result.docs).toHaveLength(1);
    expect(result.docs[0]?.slug).toBe(mockPost.slug);
  });

  it('looks up post by slug', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    const post = await client.posts.bySlug(mockPost.slug);
    expect(post).toEqual(mockPost);
  });

  it('returns null when slug not found', async () => {
    const client = createMockPrismClient({ posts: [] });
    expect(await client.posts.bySlug('missing')).toBeNull();
  });

  it('returns seeded tenants', async () => {
    const client = createMockPrismClient({ tenants: [mockTenant] });
    const result = await client.tenants.list();
    expect(result.docs).toHaveLength(1);
  });

  it('counts call invocations', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    await client.posts.list();
    await client.posts.list();
    await client.posts.bySlug(mockPost.slug);
    expect(client.__callCount('posts.list')).toBe(2);
    expect(client.__callCount('posts.bySlug')).toBe(1);
  });

  // Phase 2 collections
  it('returns seeded newsletters', async () => {
    const client = createMockPrismClient({ newsletters: [mockNewsletter] });
    const result = await client.newsletters.list();
    expect(result.docs).toHaveLength(1);
    const found = await client.newsletters.bySlug(mockNewsletter.slug);
    expect(found?.slug).toBe(mockNewsletter.slug);
  });

  it('returns seeded case studies', async () => {
    const client = createMockPrismClient({ caseStudies: [mockCaseStudy] });
    const result = await client.caseStudies.list();
    expect(result.docs).toHaveLength(1);
  });

  it('returns seeded docs', async () => {
    const client = createMockPrismClient({ docs: [mockDoc] });
    const found = await client.docs.bySlug(mockDoc.slug);
    expect(found?.slug).toBe(mockDoc.slug);
  });

  it('returns seeded snippets', async () => {
    const client = createMockPrismClient({ snippets: [mockSnippet] });
    const result = await client.snippets.list();
    expect(result.docs).toHaveLength(1);
  });

  it('returns seeded pages', async () => {
    const client = createMockPrismClient({ pages: [mockPage] });
    const found = await client.pages.bySlug(mockPage.slug);
    expect(found?.slug).toBe(mockPage.slug);
  });

  it('throws on byId miss for new collections', async () => {
    const client = createMockPrismClient({ newsletters: [] });
    await expect(client.newsletters.byId('missing')).rejects.toThrow('Mock: newsletters id missing not found');
  });

  it('returns mocked content briefs', async () => {
    const { mockContentBrief } = await import('./fixtures');
    const client = createMockPrismClient({ contentBriefs: [mockContentBrief] });
    const result = await client.contentBriefs.list();
    expect(result.docs).toHaveLength(1);
  });

  it('mocks agents.triggerContent and counts calls', async () => {
    const client = createMockPrismClient();
    const r = await client.agents.triggerContent('brief-1');
    expect(r.jobId).toContain('brief-1');
    expect(client.__callCount('agents.triggerContent')).toBe(1);
  });

  it('mocks agents.job lookup by id', async () => {
    const { mockAgentJob } = await import('./fixtures');
    const client = createMockPrismClient({ agentJobs: [mockAgentJob] });
    const job = await client.agents.job(mockAgentJob.id);
    expect(job).toEqual(mockAgentJob);
  });
});
