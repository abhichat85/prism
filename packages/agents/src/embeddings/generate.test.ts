import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const embedMock = vi.fn();
vi.mock('ai', () => ({
  embed: (args: unknown) => embedMock(args),
}));

const openaiMock = { embedding: vi.fn((model: string) => ({ modelId: model })) };
vi.mock('@ai-sdk/openai', () => ({
  createOpenAI: vi.fn(() => openaiMock),
  openai: openaiMock,
}));

describe('generateEmbedding', () => {
  beforeEach(() => {
    embedMock.mockReset();
    openaiMock.embedding.mockClear();
    embedMock.mockResolvedValue({ embedding: new Array(1536).fill(0.1) });
  });
  afterEach(() => {
    // biome-ignore lint/performance/noDelete: necessary to clean up env vars in tests
    delete process.env.EMBEDDING_PROVIDER;
    // biome-ignore lint/performance/noDelete: necessary to clean up env vars in tests
    delete process.env.EMBEDDING_MODEL;
  });

  it('returns a 1536-dim embedding by default', async () => {
    const { generateEmbedding } = await import('./generate');
    const v = await generateEmbedding('hello world');
    expect(v).toHaveLength(1536);
  });

  it('uses text-embedding-3-small by default', async () => {
    const { generateEmbedding } = await import('./generate');
    await generateEmbedding('hello');
    expect(openaiMock.embedding).toHaveBeenCalledWith('text-embedding-3-small');
  });

  it('respects EMBEDDING_MODEL env var', async () => {
    process.env.EMBEDDING_MODEL = 'text-embedding-3-large';
    vi.resetModules();
    const { generateEmbedding } = await import('./generate');
    await generateEmbedding('hello');
    expect(openaiMock.embedding).toHaveBeenCalledWith('text-embedding-3-large');
  });
});
