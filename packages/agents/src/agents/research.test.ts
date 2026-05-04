import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return {
    ...actual,
    generateObject: (args: unknown) => generateObjectMock(args),
  };
});

vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { researchAgent } from './research';

describe('researchAgent', () => {
  it('returns findings, sources, summary with telemetry', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        findings: [
          {
            claim: 'AI is transforming SaaS',
            detail: 'Multiple enterprise studies show...',
            sources: ['https://x.com/a'],
          },
          {
            claim: 'Productivity gains average 30%',
            detail: 'McKinsey 2024 report.',
            sources: ['https://mckinsey.com'],
          },
        ],
        sources: ['https://x.com/a', 'https://mckinsey.com'],
        summary: 'AI tools are becoming standard in B2B SaaS.',
      },
      usage: { promptTokens: 50, completionTokens: 200 },
    });

    const result = await researchAgent.run(
      {
        brief: {
          topic: 'How AI is changing B2B SaaS',
          targetAudience: 'B2B SaaS founders',
          keywords: ['AI agents', 'productivity'],
        },
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.findings).toHaveLength(2);
    expect(result.output.sources).toContain('https://x.com/a');
    expect(result.output.summary).toMatch(/AI tools/);
    expect(result.tokensIn).toBe(50);
    expect(result.tokensOut).toBe(200);
    expect(result.model).toContain('claude-haiku-4-5');
  });

  it('throws when generateObject throws', async () => {
    generateObjectMock.mockRejectedValueOnce(new Error('API down'));
    await expect(
      researchAgent.run(
        { brief: { topic: 't', targetAudience: 'a', keywords: [] } },
        { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
      ),
    ).rejects.toThrow('API down');
  });
});
