import { NextResponse } from 'next/server';
import { authenticateAgentRoute, isAuthorized, tenantMatches } from '../../../_lib/auth';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const auth = await authenticateAgentRoute();
  if (!isAuthorized(auth)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const job = await auth.payload.findByID({
      collection: 'agent-jobs',
      id,
      depth: 1,
    });
    if (!tenantMatches(auth, (job as { tenant?: unknown }).tenant)) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }
    return NextResponse.json(job);
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
}
