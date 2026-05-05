import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import { generateTotpSecret, generateRecoveryCodes } from '@prism/agents/auth/totp';

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config });

  const body = await req.json();
  const { email, password, recoveryCode } = body as {
    email?: string;
    password?: string;
    recoveryCode?: string;
  };

  if (!email || !password || !recoveryCode) {
    return NextResponse.json({ error: 'email, password, and recoveryCode required' }, { status: 400 });
  }

  // Authenticate with password
  let result;
  try {
    result = await payload.login({
      collection: 'authors',
      data: { email, password },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  if (!result.user) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const author = await payload.findByID({ collection: 'authors', id: result.user.id as string, depth: 0 });
  const codes = (author.totpRecoveryCodes as string[] | undefined) ?? [];

  if (!codes.includes(recoveryCode)) {
    return NextResponse.json({ error: 'Invalid recovery code' }, { status: 401 });
  }

  // Remove used code and disable TOTP
  const remainingCodes = codes.filter((c) => c !== recoveryCode);
  await payload.update({
    collection: 'authors',
    id: result.user.id as string,
    data: {
      totpEnabled: false,
      totpSecret: null,
      totpRecoveryCodes: remainingCodes.length > 0 ? remainingCodes : null,
    },
  });

  return NextResponse.json({
    ok: true,
    message: '2FA disabled. Please set up again.',
    token: result.token,
  });
}
