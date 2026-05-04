import { describe, expect, it, vi } from 'vitest';

vi.mock('./generate', () => ({
  generateEmbedding: vi.fn().mockResolvedValue(new Array(1536).fill(0.1)),
  EMBEDDING_DIMENSIONS: 1536,
}));

import { semanticSearch } from './search';

function fakePayload(rows: Array<Record<string, unknown>>) {
  const query = vi.fn().mockResolvedValue({ rows });
  return {
    payload: { db: { pool: { query } } } as never,
    query,
  };
}

describe('semanticSearch', () => {
  it('returns ranked results with score and tenant filter', async () => {
    const { payload, query } = fakePayload([
      { doc_id: 'p1', collection: 'posts', score: 0.91, content: 'about ai' },
      { doc_id: 'p2', collection: 'posts', score: 0.82, content: 'about ml' },
    ]);
    const results = await semanticSearch({
      payload,
      query: 'AI agents',
      tenantId: 't1',
      limit: 5,
    });
    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      docId: 'p1',
      collection: 'posts',
      score: 0.91,
      content: 'about ai',
    });
    const firstCall = query.mock.calls[0];
    if (!firstCall) throw new Error('query mock not called');
    const [sql, params] = firstCall;
    expect(sql).toMatch(/from content_embeddings/i);
    expect(sql).toMatch(/where tenant_id =/i);
    expect(params[1]).toBe('t1');
    expect(params[2]).toBe(5);
  });

  it('uses default limit of 5 when not provided', async () => {
    const { payload, query } = fakePayload([]);
    await semanticSearch({ payload, query: 'x', tenantId: 't1' });
    const call = query.mock.calls[0];
    if (!call) throw new Error('query mock not called');
    expect(call[1][2]).toBe(5);
  });

  it('returns empty array when no rows', async () => {
    const { payload } = fakePayload([]);
    const results = await semanticSearch({ payload, query: 'x', tenantId: 't1' });
    expect(results).toEqual([]);
  });
});
