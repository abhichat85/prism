import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config });

  // Auth: accept prk_* or prag_* keys
  const apiKey =
    req.headers.get('x-prism-api-key') ??
    req.headers.get('authorization')?.replace('Bearer ', '');

  if (!apiKey || (!apiKey.startsWith('prk_') && !apiKey.startsWith('prag_'))) {
    return NextResponse.json({ error: 'Valid API key required' }, { status: 401 });
  }

  // Resolve tenant from API key
  const tenant = await payload.find({
    collection: 'tenants',
    where: {
      or: [
        { apiKey: { equals: apiKey } },
        { agentApiKey: { equals: apiKey } },
      ],
    },
    limit: 1,
    depth: 0,
  });

  if (tenant.docs.length === 0) {
    return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
  }

  const tenantDoc = tenant.docs[0]!;
  const tenantId = String(tenantDoc.id);

  // Parse query params
  const query = req.nextUrl.searchParams.get('q');
  const limit = Math.min(parseInt(req.nextUrl.searchParams.get('limit') ?? '10', 10), 50);
  const collection = req.nextUrl.searchParams.get('collection') ?? undefined;

  if (!query || query.trim().length === 0) {
    return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
  }

  try {
    // Dynamic import to avoid bundling issues
    const { semanticSearchMulti } = await import('@prism/agents/embeddings/search-multi');

    const results = await semanticSearchMulti({
      payload,
      query: query.trim(),
      tenantId,
      limit,
      collection,
    });

    // Enrich results with doc metadata
    const enriched = await Promise.all(
      results.map(async (r) => {
        try {
          // r.collection comes from the union of supported collection slugs;
          // cast keeps Payload's strict CollectionSlug union happy.
          const doc = await payload.findByID({
            collection: r.collection as Parameters<typeof payload.findByID>[0]['collection'],
            id: r.docId,
            depth: 0,
          });
          return {
            ...r,
            doc: {
              title: (doc as { title?: string }).title ?? (doc as { subject?: string }).subject ?? null,
              slug: (doc as { slug?: string }).slug ?? null,
              publishedAt: (doc as { publishedAt?: string }).publishedAt ?? null,
            },
          };
        } catch {
          return { ...r, doc: null };
        }
      }),
    );

    return NextResponse.json({
      results: enriched,
      total: enriched.length,
      query: query.trim(),
    });
  } catch (err) {
    console.error('[search] Semantic search failed:', err);
    return NextResponse.json(
      { error: 'Search temporarily unavailable' },
      { status: 503 },
    );
  }
}
