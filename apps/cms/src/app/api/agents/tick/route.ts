import { runTick } from '@prism/agents';
import { NextResponse } from 'next/server';
import { authenticateAgentRoute, isAuthorized } from '../../_lib/auth';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  try {
    const counts = await runTick({ payload: ctx.payload });
    return NextResponse.json(counts);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'error' },
      { status: 500 },
    );
  }
}
