import type { Payload } from 'payload';
import { generateEmbedding } from './generate';

export interface SearchHit {
  docId: string;
  collection: string;
  score: number;
  content: string;
}

interface SearchArgs {
  payload: Payload;
  query: string;
  tenantId: string;
  limit?: number;
}

const SEARCH_SQL = `
  SELECT
    doc_id,
    collection,
    1 - (embedding <=> $1::vector) AS score,
    content
  FROM content_embeddings
  WHERE tenant_id = $2
  ORDER BY embedding <=> $1::vector
  LIMIT $3
`;

export async function semanticSearch(args: SearchArgs): Promise<SearchHit[]> {
  const limit = args.limit ?? 5;
  const queryEmbedding = await generateEmbedding(args.query);
  const vectorLiteral = `[${queryEmbedding.join(',')}]`;

  // biome-ignore lint/suspicious/noExplicitAny: pool typed loosely by Payload
  const pool: any = (args.payload as any).db?.pool;
  if (!pool || typeof pool.query !== 'function') {
    throw new Error('semanticSearch: payload.db.pool not available');
  }

  const result = await pool.query(SEARCH_SQL, [vectorLiteral, args.tenantId, limit]);
  return (
    result.rows as Array<{
      doc_id: string;
      collection: string;
      score: number;
      content: string;
    }>
  ).map((r) => ({
    docId: r.doc_id,
    collection: r.collection,
    score: Number(r.score),
    content: r.content,
  }));
}
