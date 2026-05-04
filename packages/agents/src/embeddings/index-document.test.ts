import { describe, expect, it, vi } from 'vitest';
import { indexDocument } from './index-document';

function fakePayload() {
  const query = vi.fn().mockResolvedValue({ rowCount: 1 });
  return {
    payload: { db: { pool: { query } } } as never,
    query,
  };
}

describe('indexDocument', () => {
  it('upserts the embedding row', async () => {
    const { payload, query } = fakePayload();
    await indexDocument({
      payload,
      docId: 'p1',
      collection: 'posts',
      tenantId: 't1',
      content: 'hello world',
      embedding: new Array(1536).fill(0.1),
    });
    expect(query).toHaveBeenCalledTimes(1);
    const call = query.mock.calls[0];
    if (!call) throw new Error('query mock not called');
    const [sql, params] = call;
    expect(sql).toMatch(/insert into content_embeddings/i);
    expect(sql).toMatch(/on conflict.*do update/i);
    expect(params[0]).toBe('p1');
    expect(params[1]).toBe('posts');
    expect(params[2]).toBe('t1');
    expect(params[3]).toBe('hello world');
    // Embedding serialized as pgvector literal
    expect(typeof params[4]).toBe('string');
    expect(params[4]).toMatch(/^\[/);
    expect(params[4]).toMatch(/\]$/);
  });

  it('rejects empty embedding arrays', async () => {
    const { payload } = fakePayload();
    await expect(
      indexDocument({
        payload,
        docId: 'p1',
        collection: 'posts',
        tenantId: 't1',
        content: 'x',
        embedding: [],
      }),
    ).rejects.toThrow(/embedding/i);
  });

  it('rejects wrong-dimension embeddings', async () => {
    const { payload } = fakePayload();
    await expect(
      indexDocument({
        payload,
        docId: 'p1',
        collection: 'posts',
        tenantId: 't1',
        content: 'x',
        embedding: new Array(512).fill(0.1),
      }),
    ).rejects.toThrow(/1536/);
  });
});
