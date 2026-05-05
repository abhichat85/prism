import config from '@payload-config';
import { runTick } from '@prism/agents';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { authenticateAgentRoute, isAuthorized } from '../../_lib/auth';

export const runtime = 'nodejs';
export const maxDuration = 300;

async function runWithCounts(): Promise<NextResponse> {
  try {
    const payload = await getPayload({ config });
    const counts = await runTick({ payload });
    return NextResponse.json(counts);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'error' },
      { status: 500 },
    );
  }
}

// Vercel Cron sends GET with `Authorization: Bearer ${CRON_SECRET}`
export async function GET(): Promise<NextResponse> {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 500 });
  }
  const h = await headers();
  const auth = h.get('authorization') ?? '';
  const provided = auth.replace(/^Bearer\s+/i, '');
  if (provided !== cronSecret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return runWithCounts();
}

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
