import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { repurposerAgent } from './repurposer';

const post = {
  title: 'AI in SaaS',
  body: {
    root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
  },
};

describe('repurposerAgent', () => {
  it('returns LinkedIn post, Twitter thread, and Newsletter draft', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        linkedinPost:
          'AI is transforming SaaS.\n\nHere are 3 things every founder should know...\n\nThoughts?',
        twitterThread: [
          '1/ AI is transforming SaaS.',
          '2/ Productivity gains are real.',
          '3/ The cost of inaction grows.',
        ],
        newsletterDraft: {
          subject: 'AI in SaaS — what to know',
          preheader: 'Three things every founder should know about AI in their SaaS.',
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
        },
      },
      usage: { promptTokens: 200, completionTokens: 800 },
    });
    const result = await repurposerAgent.run(
      { post },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.linkedinPost.length).toBeGreaterThan(0);
    expect(result.output.twitterThread.length).toBeGreaterThan(0);
    expect(result.output.newsletterDraft.subject).toBe('AI in SaaS — what to know');
  });
});
