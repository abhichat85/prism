import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

const semanticSearchMock = vi.fn();
vi.mock('../embeddings/search', () => ({
  semanticSearch: (a: unknown) => semanticSearchMock(a),
}));

import { seoAgent } from './seo';

const body = {
  root: {
    type: 'root' as const,
    version: 1,
    format: '',
    indent: 0,
    direction: 'ltr',
    children: [],
  },
};

describe('seoAgent', () => {
  it('returns body, seoTitle, seoDescription, slug, internalLinks', async () => {
    semanticSearchMock.mockResolvedValue([
      { docId: 'p1', collection: 'posts', score: 0.9, content: 'About AI tools' },
      { docId: 'p2', collection: 'posts', score: 0.85, content: 'About SaaS metrics' },
      { docId: 'p3', collection: 'posts', score: 0.8, content: 'About product-market fit' },
    ]);
    generateObjectMock.mockResolvedValue({
      object: {
        body,
        seoTitle: 'AI in B2B SaaS: 2026 Guide',
        seoDescription: 'How AI is transforming B2B SaaS go-to-market in 2026.',
        slug: 'ai-b2b-saas-2026-guide',
        internalLinks: [
          { docId: 'p1', anchor: 'AI tools' },
          { docId: 'p2', anchor: 'SaaS metrics' },
        ],
      },
      usage: { promptTokens: 200, completionTokens: 400 },
    });

    const result = await seoAgent.run(
      { body, keywords: ['ai', 'b2b saas'], topic: 'AI in B2B SaaS' },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.seoTitle.length).toBeLessThanOrEqual(70);
    expect(result.output.seoDescription.length).toBeLessThanOrEqual(160);
    expect(result.output.slug).toMatch(/^[a-z0-9-]+$/);
    expect(result.output.internalLinks).toHaveLength(2);
    expect(semanticSearchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        query: 'AI in B2B SaaS',
        tenantId: 't1',
        limit: 5,
      }),
    );
  });

  it('handles empty semantic search results', async () => {
    semanticSearchMock.mockResolvedValue([]);
    generateObjectMock.mockResolvedValue({
      object: {
        body,
        seoTitle: 'A Title',
        seoDescription: 'A description.',
        slug: 'a-title',
        internalLinks: [],
      },
      usage: { promptTokens: 100, completionTokens: 100 },
    });
    const result = await seoAgent.run(
      { body, keywords: [], topic: 'x' },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.internalLinks).toEqual([]);
  });
});
