import { describe, expect, it, vi } from 'vitest';

vi.mock('./generate', () => ({
  generateEmbedding: vi.fn().mockResolvedValue(new Array(1536).fill(0.01)),
  EMBEDDING_DIMENSIONS: 1536,
}));

import { indexDocumentMultiChunk } from './multi-chunk-indexer';

function fakePayload() {
  const query = vi.fn().mockResolvedValue({ rows: [], rowCount: 1 });
  return {
    payload: { db: { pool: { query } } } as never,
    query,
  };
}

describe('indexDocumentMultiChunk', () => {
  it('indexes short content as single chunk', async () => {
    const { payload, query } = fakePayload();
    const count = await indexDocumentMultiChunk({
      payload,
      docId: 'p1',
      collection: 'posts',
      tenantId: 't1',
      content: 'Short content',
      title: 'Title',
    });
    expect(count).toBe(1);
    // First call: DELETE, second: INSERT
    expect(query).toHaveBeenCalledTimes(2);
    const insertCall = query.mock.calls[1]!;
    expect(insertCall[0]).toMatch(/INSERT INTO content_embeddings/);
    expect(insertCall[1][5]).toBe(0); // chunk_index = 0
  });

  it('indexes long content as multiple chunks', async () => {
    const { payload, query } = fakePayload();
    const longContent = 'This is a test sentence. '.repeat(300);
    const count = await indexDocumentMultiChunk({
      payload,
      docId: 'p2',
      collection: 'posts',
      tenantId: 't1',
      content: longContent,
    });
    expect(count).toBeGreaterThan(1);
    // 1 DELETE + N INSERTs
    expect(query).toHaveBeenCalledTimes(1 + count);
  });

  it('deletes existing chunks before re-indexing', async () => {
    const { payload, query } = fakePayload();
    await indexDocumentMultiChunk({
      payload,
      docId: 'p1',
      collection: 'posts',
      tenantId: 't1',
      content: 'Content',
    });
    const deleteCall = query.mock.calls[0]!;
    expect(deleteCall[0]).toMatch(/DELETE FROM content_embeddings/);
    expect(deleteCall[1]).toEqual(['p1', 'posts', 't1']);
  });

  it('prepends title to content when provided', async () => {
    const { payload, query } = fakePayload();
    await indexDocumentMultiChunk({
      payload,
      docId: 'p1',
      collection: 'posts',
      tenantId: 't1',
      content: 'Body text',
      title: 'My Title',
    });
    const insertCall = query.mock.calls[1]!;
    expect(insertCall[1][3]).toContain('My Title');
    expect(insertCall[1][3]).toContain('Body text');
  });
});
