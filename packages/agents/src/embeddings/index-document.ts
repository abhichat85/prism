import type { Payload } from 'payload';
import { EMBEDDING_DIMENSIONS } from './generate';

interface IndexArgs {
  payload: Payload;
  docId: string;
  collection: string;
  tenantId: string;
  content: string;
  embedding: number[];
}

const UPSERT_SQL = `
  INSERT INTO content_embeddings (doc_id, collection, tenant_id, content, embedding)
  VALUES ($1, $2, $3, $4, $5::vector) ON CONFLICT (doc_id, collection) DO UPDATE SET
    content     = EXCLUDED.content,
    embedding   = EXCLUDED.embedding,
    tenant_id   = EXCLUDED.tenant_id,
    indexed_at  = now()
`;

export async function indexDocument(args: IndexArgs): Promise<void> {
  if (args.embedding.length === 0) {
    throw new Error('indexDocument: embedding array is empty');
  }
  if (args.embedding.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `indexDocument: embedding has ${args.embedding.length} dimensions, expected ${EMBEDDING_DIMENSIONS}`,
    );
  }

  const vectorLiteral = `[${args.embedding.join(',')}]`;

  // biome-ignore lint/suspicious/noExplicitAny: pool typed loosely by Payload
  const pool: any = (args.payload as any).db?.pool;
  if (!pool || typeof pool.query !== 'function') {
    throw new Error('indexDocument: payload.db.pool not available');
  }

  await pool.query(UPSERT_SQL, [
    args.docId,
    args.collection,
    args.tenantId,
    args.content,
    vectorLiteral,
  ]);
}
