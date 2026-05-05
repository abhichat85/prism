import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { headlineAgent } from './headline';

describe('headlineAgent', () => {
  it('returns 5 headline variants and picks the highest-scoring one', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        variants: [
          { style: 'curiosity', headline: 'The Hidden Truth About AI in SaaS', score: 78 },
          { style: 'data-led', headline: '74% of SaaS Teams Now Use AI', score: 92 },
          { style: 'how-to', headline: 'How to Add AI to Your SaaS Stack', score: 81 },
          { style: 'question', headline: 'Is AI the New SaaS Differentiator?', score: 70 },
          { style: 'bold', headline: 'AI Just Killed Mid-Tier SaaS', score: 88 },
        ],
      },
      usage: { promptTokens: 100, completionTokens: 200 },
    });

    const result = await headlineAgent.run(
      { body: {}, keywords: ['ai', 'saas'] },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.title).toBe('74% of SaaS Teams Now Use AI');
    expect(result.output.alternatives).toHaveLength(4);
    expect(result.output.alternatives).not.toContain('74% of SaaS Teams Now Use AI');
  });
});
