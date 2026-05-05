import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateAgentRoute, isAuthorized, tenantMatches } from '../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({
  postId: z.union([z.string(), z.number()]),
  measuredAt: z.string().datetime(),
  source: z.string().default('unknown'),
  pageViews: z.number().int().nonnegative().optional(),
  uniqueVisitors: z.number().int().nonnegative().optional(),
  avgTimeOnPage: z.number().nonnegative().optional(),
  bounceRate: z.number().min(0).max(100).optional(),
  conversions: z.number().int().nonnegative().optional(),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx) || !ctx.agentTenantId) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid body', details: parsed.error.format() },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Tenant scoping: confirm post belongs to the caller's tenant
  try {
    const post = await ctx.payload.findByID({
      collection: 'posts',
      id: data.postId,
      depth: 0,
    });
    if (!tenantMatches(ctx, (post as { tenant?: unknown }).tenant)) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }

  // Look up existing row (upsert keyed on post + source + measuredAt)
  const { docs } = await ctx.payload.find({
    collection: 'content-performance',
    where: {
      and: [
        { post: { equals: data.postId } },
        { source: { equals: data.source } },
        { measuredAt: { equals: data.measuredAt } },
      ],
    },
    limit: 1,
    depth: 0,
  });

  const fields = {
    post: data.postId,
    source: data.source,
    pageViews: data.pageViews,
    uniqueVisitors: data.uniqueVisitors,
    avgTimeOnPage: data.avgTimeOnPage,
    bounceRate: data.bounceRate,
    conversions: data.conversions,
    measuredAt: data.measuredAt,
    tenant: ctx.agentTenantId,
  };

  if (docs.length > 0) {
    await ctx.payload.update({
      collection: 'content-performance',
      id: (docs[0] as { id: string | number }).id,
      data: fields as never,
    });
  } else {
    await ctx.payload.create({
      collection: 'content-performance',
      data: fields as never,
    });
  }

  return NextResponse.json({ ok: true });
}
