import type { Payload } from 'payload';
import { extractTextFromLexical } from '../../embeddings/extract-text';
import { generateEmbedding } from '../../embeddings/generate';
import { indexDocument } from '../../embeddings/index-document';
import type { EmbedDocumentPayload } from '../jobs';

interface Args {
  payload: Payload;
  data: EmbedDocumentPayload;
}

export async function handleEmbedDocument(args: Args): Promise<void> {
  const { payload, data } = args;
  const doc = (await payload.findByID({
    collection: data.collection as never,
    id: data.docId,
    depth: 0,
  })) as { id: string | number; title?: string; subject?: string; body?: unknown } | null;

  if (!doc || !doc.body) return;

  const titleText = (doc.title ?? doc.subject ?? '').toString();
  const bodyText = extractTextFromLexical(doc.body as never);
  const content = `${titleText}\n\n${bodyText}`.slice(0, 6000);
  if (content.trim().length === 0) return;

  const embedding = await generateEmbedding(content);
  await indexDocument({
    payload,
    docId: String(data.docId),
    collection: data.collection,
    tenantId: data.tenantId,
    content,
    embedding,
  });
}
