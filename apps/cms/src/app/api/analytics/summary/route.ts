import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config });

  const tenantId = req.nextUrl.searchParams.get('tenantId');
  const days = parseInt(req.nextUrl.searchParams.get('days') ?? '30', 10);

  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 });
  }

  const since = new Date();
  since.setDate(since.getDate() - days);

  const performance = await payload.find({
    collection: 'content-performance',
    where: {
      tenant: { equals: tenantId },
      measuredAt: { greater_than: since.toISOString() },
    },
    limit: 1000,
    depth: 1,
    sort: '-measuredAt',
  });

  const docs = performance.docs as Array<{
    post: unknown;
    pageViews?: number;
    uniqueVisitors?: number;
    avgTimeOnPage?: number;
    bounceRate?: number;
    conversions?: number;
    measuredAt: string;
  }>;

  // Aggregate KPIs
  const totalPageViews = docs.reduce((sum, d) => sum + (d.pageViews ?? 0), 0);
  const totalUniqueVisitors = docs.reduce((sum, d) => sum + (d.uniqueVisitors ?? 0), 0);
  const avgTimeOnPage = docs.length > 0
    ? docs.reduce((sum, d) => sum + (d.avgTimeOnPage ?? 0), 0) / docs.length
    : 0;
  const avgBounceRate = docs.length > 0
    ? docs.reduce((sum, d) => sum + (d.bounceRate ?? 0), 0) / docs.length
    : 0;
  const totalConversions = docs.reduce((sum, d) => sum + (d.conversions ?? 0), 0);

  // Top posts by page views
  const postMap = new Map<string, { title: string; slug: string; views: number; visitors: number }>();
  for (const doc of docs) {
    const post = doc.post as { id?: string; title?: string; slug?: string } | string;
    const postId = typeof post === 'string' ? post : post?.id ?? 'unknown';
    const title = typeof post === 'object' ? (post?.title ?? 'Untitled') : 'Untitled';
    const slug = typeof post === 'object' ? (post?.slug ?? '') : '';

    const existing = postMap.get(postId) ?? { title, slug, views: 0, visitors: 0 };
    existing.views += doc.pageViews ?? 0;
    existing.visitors += doc.uniqueVisitors ?? 0;
    postMap.set(postId, existing);
  }

  const topPosts = Array.from(postMap.entries())
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  return NextResponse.json({
    period: { days, since: since.toISOString() },
    kpis: {
      totalPageViews,
      totalUniqueVisitors,
      avgTimeOnPage: Math.round(avgTimeOnPage * 10) / 10,
      avgBounceRate: Math.round(avgBounceRate * 10) / 10,
      totalConversions,
    },
    topPosts,
    totalRecords: performance.totalDocs,
  });
}
