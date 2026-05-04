import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { brandVoiceAgent } from './brand-voice';

const minimalBody = {
  root: {
    type: 'root' as const,
    version: 1,
    format: '',
    indent: 0,
    direction: 'ltr',
    children: [],
  },
};

describe('brandVoiceAgent', () => {
  it('returns revised body matching the brand voice', async () => {
    generateObjectMock.mockResolvedValue({
      object: { body: minimalBody },
      usage: { promptTokens: 150, completionTokens: 500 },
    });
    const result = await brandVoiceAgent.run(
      {
        body: minimalBody,
        brandVoice: {
          root: {
            type: 'root',
            version: 1,
            format: '',
            indent: 0,
            direction: 'ltr',
            children: [],
          },
        },
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.body).toBeDefined();
    expect(result.tokensIn).toBe(150);
  });

  it('handles empty brand voice gracefully (passthrough)', async () => {
    generateObjectMock.mockResolvedValue({
      object: { body: minimalBody },
      usage: { promptTokens: 50, completionTokens: 50 },
    });
    const result = await brandVoiceAgent.run(
      { body: minimalBody, brandVoice: null },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.body).toBeDefined();
  });
});
