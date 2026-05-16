'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { semanticSearch } from '@prism/agents';
import { requireOperator } from '../_lib/requireOperator';

export type SearchResult = {
  docId: string;
  collection: string;
  score: number;
  content: string;
};

export async function searchAction(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];
  const { tenant } = await requireOperator();
  const payload = await getPayload({ config });
  try {
    const hits = await semanticSearch({
      payload,
      query: query.trim(),
      tenantId: String(tenant.id),
      limit: 20,
    });
    return hits.map((h) => ({
      docId: h.docId,
      collection: h.collection,
      score: h.score,
      content: h.content,
    }));
  } catch (err) {
    console.error('[searchAction] semantic search failed:', err);
    return [];
  }
}
