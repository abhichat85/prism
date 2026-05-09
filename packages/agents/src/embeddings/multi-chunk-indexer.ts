import type { Payload } from 'payload';
import { chunkText } from './chunker';
import { generateEmbedding, EMBEDDING_DIMENSIONS } from './generate';

export interface MultiChunkIndexOptions {
  payload: Payload;
  docId: string;
  collection: string;
  tenantId: string;
  content: string;
  title?: string;
}

/**
 * Index a document with multi-chunk embeddings.
 * Splits the content into overlapping chunks, generates embeddings for each,
 * and upserts them into content_embeddings with chunk_index.
 */
export async function indexDocumentMultiChunk(opts: MultiChunkIndexOptions): Promise<number> {
  const { payload, docId, collection, tenantId, content, title } = opts;
  // payload.db is the postgres adapter at runtime; cast through unknown
  // because the shipped DatabaseAdapter type doesn't expose the raw pool.
  const pool = (payload.db as unknown as { pool: { query: Function } }).pool;

  // Prepend title to each chunk for context
  const fullText = title ? `${title}\n\n${content}` : content;
  const chunks = chunkText(fullText);

  // Delete existing chunks for this doc (handles re-indexing)
  await pool.query(
    `DELETE FROM content_embeddings WHERE doc_id = $1 AND collection = $2 AND tenant_id = $3`,
    [docId, collection, tenantId],
  );

  // Insert each chunk
  for (const chunk of chunks) {
    const embedding = await generateEmbedding(chunk.text);
    const vectorLiteral = `[${embedding.join(',')}]`;

    await pool.query(
      `INSERT INTO content_embeddings (doc_id, collection, tenant_id, content, embedding, chunk_index)
       VALUES ($1, $2, $3, $4, $5::vector, $6)`,
      [docId, collection, tenantId, chunk.text, vectorLiteral, chunk.index],
    );
  }

  return chunks.length;
}
