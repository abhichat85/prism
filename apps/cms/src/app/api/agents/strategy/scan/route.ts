import { JOB_TYPES, createQueueClient } from '@prism/agents';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateAgentRoute, isAuthorized } from '../../../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({ tenantId: z.string().optional() });

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => ({})));
  const tenantId = parsed.success ? (parsed.data.tenantId ?? ctx.tenantId) : ctx.tenantId;
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 });
  }
  try {
    const cs = process.env.DATABASE_URI;
    if (!cs) throw new Error('DATABASE_URI not set');
    const boss = await createQueueClient({ connectionString: cs });
    const id = await boss.send(JOB_TYPES.STRATEGY_SCAN, { tenantId });
    return NextResponse.json({ jobId: id }, { status: 202 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'error' },
      { status: 500 },
    );
  }
}
