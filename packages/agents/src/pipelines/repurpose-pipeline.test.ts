import { describe, expect, it, vi } from 'vitest';

vi.mock('../agents/repurposer', () => ({
  repurposerAgent: {
    name: 'repurposer',
    run: vi.fn(async () => ({
      output: {
        linkedinPost: 'LinkedIn body...',
        twitterThread: ['1/ tweet', '2/ tweet'],
        newsletterDraft: {
          subject: 'Subject',
          preheader: 'Pre',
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
      preview: 'Repurposed',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));

import { runRepurposePipeline } from './repurpose-pipeline';

function fakePayload() {
  const post = {
    id: 'post-1',
    title: 'Original',
    body: {
      root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
    },
    tenant: { id: 'ten-1', agentConfig: null },
  };
  const job = { id: 'job-1', sourcePost: 'post-1', steps: [] };
  const findByID = vi.fn(async ({ collection }: { collection: string }) => {
    if (collection === 'agent-jobs') return job;
    if (collection === 'posts') return post;
    if (collection === 'tenants') return post.tenant;
    return {};
  });
  const update = vi.fn(async () => ({}));
  const create = vi.fn(async () => ({ id: 'newsletter-new' }));
  return { payload: { findByID, update, create } as never, update, create };
}

describe('runRepurposePipeline', () => {
  it('creates a draft Newsletter and completes the job', async () => {
    const { payload, create } = fakePayload();
    const result = await runRepurposePipeline({ payload, agentJobId: 'job-1' });
    expect(result.status).toBe('completed');
    expect(result.resultId).toBe('newsletter-new');
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'newsletters',
        data: expect.objectContaining({
          subject: 'Subject',
          preheader: 'Pre',
          _status: 'draft',
          reviewStatus: 'draft',
        }),
      }),
    );
  });
});
