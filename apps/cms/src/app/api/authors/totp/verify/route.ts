import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import { verifyTotp } from '@prism/agents/auth/totp';

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config });

  const { user } = await payload.auth({ headers: req.headers });
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const code = body?.code as string;

  if (!code || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: 'Invalid code format' }, { status: 400 });
  }

  const author = await payload.findByID({ collection: 'authors', id: user.id as string, depth: 0 });
  const secret = author.totpSecret as string | undefined;

  if (!secret) {
    return NextResponse.json({ error: 'TOTP not set up. Call /api/authors/totp/setup first.' }, { status: 400 });
  }

  if (!verifyTotp(secret, code)) {
    return NextResponse.json({ error: 'Invalid code' }, { status: 401 });
  }

  // Enable TOTP
  await payload.update({
    collection: 'authors',
    id: user.id as string,
    data: { totpEnabled: true },
  });

  return NextResponse.json({ ok: true, message: '2FA enabled successfully' });
}
