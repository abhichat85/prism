import { describe, expect, it, vi } from 'vitest';

const { generateMock, indexMock } = vi.hoisted(() => ({
  generateMock: vi.fn().mockResolvedValue(new Array(1536).fill(0.1)),
  indexMock: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../embeddings/generate', () => ({
  generateEmbedding: generateMock,
  EMBEDDING_DIMENSIONS: 1536,
}));

vi.mock('../../embeddings/index-document', () => ({
  indexDocument: indexMock,
}));

import { handleEmbedDocument } from './embed-document';

describe('handleEmbedDocument', () => {
  it('extracts text, generates embedding, upserts', async () => {
    const doc = {
      id: 'p1',
      title: 'Hello',
      body: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [{ type: 'text', text: 'World text body' }],
            },
          ],
        },
      },
    };
    const findByID = vi.fn().mockResolvedValue(doc);
    const payload = { findByID, db: { pool: {} } } as never;
    await handleEmbedDocument({
      payload,
      data: { docId: 'p1', collection: 'posts', tenantId: 't1' },
    });
    expect(findByID).toHaveBeenCalledWith({ collection: 'posts', id: 'p1', depth: 0 });
    expect(generateMock).toHaveBeenCalledWith(expect.stringContaining('Hello'));
    expect(indexMock).toHaveBeenCalledWith(
      expect.objectContaining({
        docId: 'p1',
        collection: 'posts',
        tenantId: 't1',
      }),
    );
  });

  it('skips when document body is missing', async () => {
    indexMock.mockClear();
    const findByID = vi.fn().mockResolvedValue({ id: 'p1', body: null });
    const payload = { findByID, db: { pool: {} } } as never;
    await handleEmbedDocument({
      payload,
      data: { docId: 'p1', collection: 'posts', tenantId: 't1' },
    });
    expect(indexMock).not.toHaveBeenCalled();
  });
});
