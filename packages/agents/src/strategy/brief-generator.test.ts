import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});

vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { generateBrief } from './brief-generator';

describe('generateBrief', () => {
  it('returns a fully-shaped ContentBrief skeleton', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        title: 'AI Agents in B2B SaaS — A 2026 Field Guide',
        topic: 'How AI agents are transforming B2B SaaS workflows in 2026.',
        keywords: ['ai agents', 'b2b saas', 'productivity'],
        targetAudience: 'B2B SaaS founders and product leaders',
        tone: 'professional',
        outlineH2s: [
          'What are AI agents',
          'Real adoption stats',
          'Implementation playbook',
          'Pitfalls',
          "What's next",
        ],
      },
      usage: { promptTokens: 100, completionTokens: 200 },
    });

    const result = await generateBrief({
      gap: {
        topic: 'AI agents',
        topSimilarity: 0.2,
        competitorFrequency: 4,
        performanceProxy: 0.7,
        gapScore: 0.7,
      },
      scrapedCompetitors: [
        {
          url: 'https://comp.com/a',
          title: 'AI agents are eating SaaS',
          h1: 'AI agents',
          firstParagraph: 'They are.',
        },
      ],
      tenantConfig: null,
    });

    expect(result.title).toMatch(/AI/);
    expect(result.keywords).toContain('ai agents');
    expect(result.outlineH2s).toHaveLength(5);
    expect(result.tokensIn).toBe(100);
  });
});
