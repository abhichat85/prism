import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';

export const dynamic = 'force-dynamic';

export async function GET() {
  const checks: Record<string, 'ok' | 'error'> = {
    db: 'error',
    cms: 'error',
  };

  try {
    const payload = await getPayload({ config });
    checks.cms = 'ok';

    // Test DB connection
    try {
      await payload.find({ collection: 'tenants', limit: 1, depth: 0 });
      checks.db = 'ok';
    } catch {
      checks.db = 'error';
    }
  } catch {
    checks.cms = 'error';
  }

  const allOk = Object.values(checks).every((v) => v === 'ok');

  return NextResponse.json(
    {
      status: allOk ? 'healthy' : 'degraded',
      checks,
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version ?? '0.0.0',
    },
    { status: allOk ? 200 : 503 },
  );
}
