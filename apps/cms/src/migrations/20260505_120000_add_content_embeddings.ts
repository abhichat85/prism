import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres';

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const sql = `
    CREATE EXTENSION IF NOT EXISTS vector;

    CREATE TABLE IF NOT EXISTS content_embeddings (
      id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      doc_id       text NOT NULL,
      collection   text NOT NULL,
      tenant_id    text NOT NULL,
      content      text NOT NULL,
      embedding    vector(1536) NOT NULL,
      indexed_at   timestamptz NOT NULL DEFAULT now(),
      UNIQUE (doc_id, collection)
    );

    CREATE INDEX IF NOT EXISTS content_embeddings_tenant_idx
      ON content_embeddings (tenant_id);

    CREATE INDEX IF NOT EXISTS content_embeddings_hnsw_idx
      ON content_embeddings
      USING hnsw (embedding vector_cosine_ops);
  `;

  // Payload exposes the underlying pg pool via db.drizzle.session.client (postgres adapter)
  // The simpler stable API: payload.db.drizzle.execute() with raw SQL.
  // biome-ignore lint/suspicious/noExplicitAny: drizzle types not exported from payload
  const drizzle: any = (payload.db as any).drizzle;
  await drizzle.execute(sql);
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  const sql = `
    DROP INDEX IF EXISTS content_embeddings_hnsw_idx;
    DROP INDEX IF EXISTS content_embeddings_tenant_idx;
    DROP TABLE IF EXISTS content_embeddings;
  `;
  // biome-ignore lint/suspicious/noExplicitAny: drizzle types not exported from payload
  const drizzle: any = (payload.db as any).drizzle;
  await drizzle.execute(sql);
}
