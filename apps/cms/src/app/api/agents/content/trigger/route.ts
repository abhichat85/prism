import { triggerContentPipeline } from '@prism/agents';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateAgentRoute, isAuthorized, tenantMatches } from '../../../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({ briefId: z.string() });

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid body', details: parsed.error.format() },
      { status: 400 },
    );
  }

  // Tenant scoping: ensure the brief belongs to the caller's tenant
  try {
    const brief = await ctx.payload.findByID({
      collection: 'content-briefs',
      id: parsed.data.briefId,
      depth: 0,
    });
    if (!tenantMatches(ctx, (brief as { tenant?: unknown }).tenant)) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }

  try {
    const jobId = await triggerContentPipeline({
      payload: ctx.payload,
      briefId: parsed.data.briefId,
    });
    return NextResponse.json({ jobId }, { status: 202 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    if (message.includes('approved')) {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
