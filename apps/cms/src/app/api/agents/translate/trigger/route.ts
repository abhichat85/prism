import { triggerTranslatePipeline } from '@prism/agents';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateAgentRoute, isAuthorized, tenantMatches } from '../../../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({
  postId: z.string(),
  languages: z.array(z.string()).optional(),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 });
  }
  // Tenant scoping
  try {
    const post = await ctx.payload.findByID({
      collection: 'posts',
      id: parsed.data.postId,
      depth: 0,
    });
    if (!tenantMatches(ctx, (post as { tenant?: unknown }).tenant)) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
  try {
    const jobId = await triggerTranslatePipeline({
      payload: ctx.payload,
      postId: parsed.data.postId,
      languages: parsed.data.languages,
    });
    return NextResponse.json({ jobId }, { status: 202 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'error' },
      { status: 500 },
    );
  }
}
