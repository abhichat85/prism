import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { translatorAgent } from './translator';

const body = {
  root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
};

describe('translatorAgent', () => {
  it('translates all structured fields to target language', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        translated: {
          title: 'IA en SaaS',
          body,
          excerpt: 'Cómo la IA está transformando el SaaS.',
          seoTitle: 'IA en SaaS: Guía 2026',
          seoDescription: 'Cómo la IA está cambiando el SaaS B2B en 2026.',
        },
      },
      usage: { promptTokens: 250, completionTokens: 700 },
    });
    const result = await translatorAgent.run(
      {
        post: {
          title: 'AI in SaaS',
          body,
          excerpt: 'How AI is changing SaaS.',
          seoTitle: 'AI in SaaS',
          seoDescription: 'How AI is changing B2B SaaS in 2026.',
        },
        targetLanguage: 'es',
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.translated.title).toBe('IA en SaaS');
    expect(result.output.translated.excerpt).toMatch(/IA/);
    expect(result.preview).toContain('es');
  });
});
