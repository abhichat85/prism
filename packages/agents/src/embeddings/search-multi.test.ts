import { describe, expect, it, vi } from 'vitest';

vi.mock('./generate', () => ({
  generateEmbedding: vi.fn().mockResolvedValue(new Array(1536).fill(0.1)),
  EMBEDDING_DIMENSIONS: 1536,
}));

import { semanticSearchMulti } from './search-multi';

function fakePayload(rows: Array<Record<string, unknown>>) {
  const query = vi.fn().mockResolvedValue({ rows });
  return {
    payload: { db: { pool: { query } } } as never,
    query,
  };
}

describe('semanticSearchMulti', () => {
  it('returns deduplicated results with best chunk per doc', async () => {
    const { payload, query } = fakePayload([
      { doc_id: 'p1', collection: 'posts', score: 0.92, content: 'about AI', chunk_index: 2 },
      { doc_id: 'p2', collection: 'posts', score: 0.85, content: 'about ML', chunk_index: 0 },
    ]);

    const results = await semanticSearchMulti({
      payload,
      query: 'AI agents',
      tenantId: 't1',
      limit: 5,
    });

    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      docId: 'p1',
      collection: 'posts',
      score: 0.92,
      content: 'about AI',
      chunkIndex: 2,
    });
  });

  it('filters by collection when specified', async () => {
    const { payload, query } = fakePayload([]);

    await semanticSearchMulti({
      payload,
      query: 'test',
      tenantId: 't1',
      collection: 'newsletters',
    });

    const sql = query.mock.calls[0]![0] as string;
    expect(sql).toMatch(/AND collection = \$3/);
    expect(query.mock.calls[0]![1]).toContain('newsletters');
  });

  it('uses default limit of 10', async () => {
    const { payload, query } = fakePayload([]);

    await semanticSearchMulti({ payload, query: 'x', tenantId: 't1' });

    const params = query.mock.calls[0]![1] as unknown[];
    expect(params[params.length - 1]).toBe(10);
  });

  it('returns empty array when no results', async () => {
    const { payload } = fakePayload([]);
    const results = await semanticSearchMulti({ payload, query: 'x', tenantId: 't1' });
    expect(results).toEqual([]);
  });
});
