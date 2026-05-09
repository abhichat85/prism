import type { Payload } from 'payload';
import { generateEmbedding } from './generate';

export interface SemanticSearchOptions {
  payload: Payload;
  query: string;
  tenantId: string;
  limit?: number;
  collection?: string; // Optional: filter to a specific collection
}

export interface SearchResult {
  docId: string;
  collection: string;
  score: number;
  content: string; // Best matching chunk
  chunkIndex: number;
}

/**
 * Semantic search with multi-chunk support.
 * Returns the best-matching chunk per document, deduplicated.
 */
export async function semanticSearchMulti(opts: SemanticSearchOptions): Promise<SearchResult[]> {
  const { payload, query, tenantId, limit = 10, collection } = opts;
  // payload.db is the postgres adapter at runtime; cast through unknown
  // because the shipped DatabaseAdapter type doesn't expose the raw pool.
  const pool = (payload.db as unknown as { pool: { query: Function } }).pool;

  const queryEmbedding = await generateEmbedding(query);
  const vectorLiteral = `[${queryEmbedding.join(',')}]`;

  // Use DISTINCT ON to get best chunk per doc
  let sql = `
    SELECT DISTINCT ON (doc_id, collection)
      doc_id, collection, chunk_index,
      1 - (embedding <=> $1::vector) AS score,
      content
    FROM content_embeddings
    WHERE tenant_id = $2
  `;
  const params: unknown[] = [vectorLiteral, tenantId];

  if (collection) {
    sql += ` AND collection = $3`;
    params.push(collection);
  }

  sql += `
    ORDER BY doc_id, collection, embedding <=> $1::vector
  `;

  // Wrap to sort by score and limit
  const wrappedSql = `
    SELECT * FROM (${sql}) AS deduplicated
    ORDER BY score DESC
    LIMIT $${params.length + 1}
  `;
  params.push(limit);

  const result = await pool.query(wrappedSql, params);

  return (result.rows as Array<Record<string, unknown>>).map((r) => ({
    docId: r.doc_id as string,
    collection: r.collection as string,
    score: r.score as number,
    content: r.content as string,
    chunkIndex: r.chunk_index as number,
  }));
}
