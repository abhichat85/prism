import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { factCheckAgent } from './fact-check';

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

describe('factCheckAgent', () => {
  it('returns body and flags', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        flags: [
          {
            claim: 'AI productivity rose 30%',
            severity: 'unsupported',
            suggestion: 'Cite McKinsey 2024.',
          },
          {
            claim: 'Most enterprises use AI',
            severity: 'vague',
            suggestion: 'Quantify "most" with a stat.',
          },
        ],
      },
      usage: { promptTokens: 100, completionTokens: 200 },
    });
    const result = await factCheckAgent.run(
      { body, research: { findings: [], sources: [], summary: '' } },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.body).toBe(body);
    expect(result.output.flags).toHaveLength(2);
    expect(result.preview).toMatch(/unsupported|vague/);
  });

  it('returns empty flags when nothing flagged', async () => {
    generateObjectMock.mockResolvedValue({
      object: { flags: [] },
      usage: { promptTokens: 80, completionTokens: 20 },
    });
    const result = await factCheckAgent.run(
      { body, research: { findings: [], sources: [], summary: '' } },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.flags).toEqual([]);
    expect(result.preview).toContain('No flags');
  });
});
