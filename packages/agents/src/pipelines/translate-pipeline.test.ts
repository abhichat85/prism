import { describe, expect, it, vi } from 'vitest';

vi.mock('../agents/translator', () => ({
  translatorAgent: {
    name: 'translator',
    run: vi.fn(async ({ targetLanguage }: { targetLanguage: string }) => ({
      output: {
        translated: {
          title: `Title-${targetLanguage}`,
          body: {
            root: {
              type: 'root',
              version: 1,
              format: '',
              indent: 0,
              direction: 'ltr',
              children: [],
            },
          },
          excerpt: `Ex-${targetLanguage}`,
          seoTitle: `SEO-${targetLanguage}`,
          seoDescription: `Desc-${targetLanguage}`,
        },
      },
      preview: `Translated to ${targetLanguage}`,
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));

import { TranslatePipelinePayload } from '../queue/jobs';
import { runTranslatePipeline } from './translate-pipeline';

interface CreateCallArg {
  collection: string;
  data: Record<string, unknown>;
}

interface UpdateCallArg {
  collection: string;
  id: string | number;
  data: Record<string, unknown>;
}

function fakePayload(translationLanguages: string[]) {
  const post = {
    id: 'post-1',
    title: 'Original',
    slug: 'original',
    body: {},
    excerpt: 'ex',
    seoTitle: 'st',
    seoDescription: 'sd',
    tags: [],
    tenant: {
      id: 'ten-1',
      agentConfig: null,
      translationLanguages: translationLanguages.map((l) => ({ language: l })),
    },
  };
  const job = { id: 'job-1', sourcePost: 'post-1', steps: [] };
  const findByID = vi.fn(async ({ collection }: { collection: string }) => {
    if (collection === 'agent-jobs') return job;
    if (collection === 'posts') return post;
    if (collection === 'tenants') return post.tenant;
    return {};
  });
  const update = vi.fn(async () => ({}));
  let counter = 0;
  const create = vi.fn(async () => ({ id: `post-translated-${++counter}` }));
  return { payload: { findByID, update, create } as never, create, update };
}

describe('runTranslatePipeline', () => {
  it('creates a sibling post per configured language', async () => {
    const { payload, create } = fakePayload(['es', 'fr']);
    const result = await runTranslatePipeline({ payload, agentJobId: 'job-1' });
    expect(result.status).toBe('completed');
    expect(create).toHaveBeenCalledTimes(2);
    const calls = create.mock.calls as unknown as Array<[CreateCallArg]>;
    const slugs = calls.map((c) => c[0].data.slug as string);
    expect(slugs).toContain('original-es');
    expect(slugs).toContain('original-fr');
  });

  it('honours languages override (ignores tenant default)', async () => {
    const { payload, create } = fakePayload(['es']);
    await runTranslatePipeline({ payload, agentJobId: 'job-1', languages: ['ja', 'de'] });
    expect(create).toHaveBeenCalledTimes(2);
    const calls = create.mock.calls as unknown as Array<[CreateCallArg]>;
    const slugs = calls.map((c) => c[0].data.slug as string);
    expect(slugs).toContain('original-ja');
    expect(slugs).toContain('original-de');
  });

  it('preserves languages array through TranslatePipelinePayload Zod round-trip', () => {
    const raw = { agentJobId: 'job-1', languages: ['es', 'fr'] };
    const parsed = TranslatePipelinePayload.parse(raw);
    expect(parsed.agentJobId).toBe('job-1');
    expect(parsed.languages).toEqual(['es', 'fr']);
  });

  it('fails the job when no languages are configured', async () => {
    const { payload, update } = fakePayload([]);
    const result = await runTranslatePipeline({ payload, agentJobId: 'job-1' });
    expect(result.status).toBe('failed');
    const updateCalls = update.mock.calls as unknown as Array<[UpdateCallArg]>;
    const failedUpdate = updateCalls.find((c) => c[0].data.status === 'failed');
    expect(failedUpdate).toBeDefined();
  });
});
