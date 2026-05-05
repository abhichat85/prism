import { describe, expect, it, vi } from 'vitest';

vi.mock('../agents/research', () => ({
  researchAgent: {
    name: 'research',
    run: vi.fn(async () => ({
      output: { findings: [], sources: [], summary: 'sum' },
      preview: 'sum',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/writer', () => ({
  writerAgent: {
    name: 'writer',
    run: vi.fn(async () => ({
      output: {
        body: {
          root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
        },
        excerpt: 'ex',
      },
      preview: 'ex',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/editor', () => ({
  editorAgent: {
    name: 'editor',
    run: vi.fn(async () => ({
      output: {
        body: {
          root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
        },
        changes: [],
      },
      preview: '',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/brand-voice', () => ({
  brandVoiceAgent: {
    name: 'brandVoice',
    run: vi.fn(async () => ({
      output: {
        body: {
          root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
        },
      },
      preview: '',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/fact-check', () => ({
  factCheckAgent: {
    name: 'factCheck',
    run: vi.fn(async () => ({
      output: {
        body: {
          root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
        },
        flags: [],
      },
      preview: '',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/seo', () => ({
  seoAgent: {
    name: 'seo',
    run: vi.fn(async () => ({
      output: {
        body: {
          root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] },
        },
        seoTitle: 'T',
        seoDescription: 'D',
        slug: 's',
        internalLinks: [],
      },
      preview: '',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/headline', () => ({
  headlineAgent: {
    name: 'headline',
    run: vi.fn(async () => ({
      output: { title: 'Final Title', alternatives: [], scoreBreakdown: {} },
      preview: '',
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/image', () => ({
  imageAgent: {
    name: 'image',
    run: vi.fn(async () => ({
      output: { mediaId: 'media-1', prompt: '', model: '' },
      preview: '',
      tokensIn: 0,
      tokensOut: 0,
      model: 'm',
    })),
  },
}));
vi.mock('../agents/ai-author', () => ({
  getOrCreateAiAuthor: vi.fn(async () => ({ id: 'author-ai', email: 'a@b' })),
}));

import { runContentPipeline } from './content-pipeline';

interface CreateCallArg {
  collection: string;
  data: Record<string, unknown>;
}

interface UpdateCallArg {
  collection: string;
  id: string | number;
  data: Record<string, unknown>;
}

function fakePayload() {
  const briefDoc = {
    id: 'brief-1',
    title: 'Brief',
    topic: 'AI in SaaS',
    targetCollection: 'posts',
    keywords: [{ keyword: 'ai' }],
    targetAudience: 'Founders',
    tone: 'professional',
    outline: null,
    status: 'approved',
    tenant: {
      id: 'ten-1',
      slug: 'einstein-labs',
      name: 'Einstein Labs',
      brandVoice: null,
      autoPublishPolicy: 'review_required',
      agentConfig: null,
    },
  };
  const agentJobDoc = { id: 'job-1', contentBrief: 'brief-1', steps: [] };
  const findByID = vi.fn(async ({ collection }: { collection: string }) => {
    if (collection === 'content-briefs') return briefDoc;
    if (collection === 'agent-jobs') return agentJobDoc;
    if (collection === 'tenants') return briefDoc.tenant;
    throw new Error(`unexpected collection: ${collection}`);
  });
  const update = vi.fn(async () => ({}));
  const create = vi.fn(async ({ collection }: { collection: string }) => ({
    id: `${collection}-new`,
  }));
  return {
    payload: { findByID, update, create } as never,
    update,
    create,
  };
}

describe('runContentPipeline', () => {
  it('runs all 8 agents in order, creates the post, marks brief and job completed', async () => {
    const { payload, create, update } = fakePayload();
    const result = await runContentPipeline({ payload, agentJobId: 'job-1' });

    expect(result.status).toBe('completed');
    expect(result.resultId).toBe('posts-new');
    expect(result.resultCollection).toBe('posts');

    const createCalls = create.mock.calls as unknown as Array<[CreateCallArg]>;
    const createCall = createCalls.find((c) => c[0].collection === 'posts');
    expect(createCall).toBeDefined();
    const createData = createCall?.[0].data;
    expect(createData?.title).toBe('Final Title');
    expect(createData?.featuredImage).toBe('media-1');
    expect(createData?.author).toBe('author-ai');
    expect(createData?.reviewStatus).toBe('in_review');
    expect(createData?._status).toBe('draft');

    const updateCalls = update.mock.calls as unknown as Array<[UpdateCallArg]>;
    const briefUpdate = updateCalls.find(
      (c) => c[0].collection === 'content-briefs' && c[0].data.status === 'completed',
    );
    expect(briefUpdate).toBeDefined();
    const jobCompletedUpdate = updateCalls.find(
      (c) => c[0].collection === 'agent-jobs' && c[0].data.status === 'completed',
    );
    expect(jobCompletedUpdate).toBeDefined();
  });

  it('respects autoPublishPolicy=auto_publish (sets reviewStatus=approved, _status=published)', async () => {
    const { payload, create } = fakePayload();
    (payload as unknown as { findByID: ReturnType<typeof vi.fn> }).findByID = vi.fn(
      async ({ collection }: { collection: string }) => {
        if (collection === 'content-briefs')
          return {
            id: 'brief-1',
            title: 'B',
            topic: 'T',
            targetCollection: 'posts',
            keywords: [],
            targetAudience: '',
            tone: 'professional',
            outline: null,
            status: 'approved',
            tenant: {
              id: 'ten-1',
              slug: 's',
              name: 'N',
              brandVoice: null,
              autoPublishPolicy: 'auto_publish',
              agentConfig: null,
            },
          };
        if (collection === 'agent-jobs') return { id: 'job-1', contentBrief: 'brief-1', steps: [] };
        return {};
      },
    );
    await runContentPipeline({ payload, agentJobId: 'job-1' });
    const createCalls = create.mock.calls as unknown as Array<[CreateCallArg]>;
    const createCall = createCalls.find((c) => c[0].collection === 'posts');
    expect(createCall?.[0].data.reviewStatus).toBe('approved');
    expect(createCall?.[0].data._status).toBe('published');
  });
});
