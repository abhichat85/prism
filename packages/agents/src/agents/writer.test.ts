import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-sonnet-4-6' })),
}));

import { writerAgent } from './writer';

describe('writerAgent', () => {
  it('returns a Lexical body and excerpt', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        body: {
          root: {
            type: 'root',
            version: 1,
            format: '',
            indent: 0,
            direction: 'ltr',
            children: [
              {
                type: 'heading',
                tag: 'h2',
                version: 1,
                format: '',
                indent: 0,
                direction: 'ltr',
                children: [
                  {
                    type: 'text',
                    version: 1,
                    format: 0,
                    detail: 0,
                    mode: 'normal',
                    style: '',
                    text: 'Intro',
                  },
                ],
              },
              {
                type: 'paragraph',
                version: 1,
                format: '',
                indent: 0,
                direction: 'ltr',
                children: [
                  {
                    type: 'text',
                    version: 1,
                    format: 0,
                    detail: 0,
                    mode: 'normal',
                    style: '',
                    text: 'Body text.',
                  },
                ],
              },
            ],
          },
        },
        excerpt: 'A short excerpt for the post.',
      },
      usage: { promptTokens: 100, completionTokens: 800 },
    });

    const result = await writerAgent.run(
      {
        brief: {
          topic: 'AI in SaaS',
          targetAudience: 'Founders',
          keywords: ['ai'],
          tone: 'professional',
          outline: null,
        },
        research: { findings: [], sources: [], summary: 'Summary' },
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.body.root.children).toHaveLength(2);
    expect(result.output.excerpt).toBe('A short excerpt for the post.');
    expect(result.tokensIn).toBe(100);
    expect(result.tokensOut).toBe(800);
  });
});
