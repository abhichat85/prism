import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import { generateTotpSecret, generateRecoveryCodes, generateTotpUri } from '@prism/agents/auth/totp';

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config });

  // Get authenticated user from cookie
  const { user } = await payload.auth({ headers: req.headers });
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const secret = generateTotpSecret();
  const uri = generateTotpUri(secret, user.email as string);
  const recoveryCodes = generateRecoveryCodes();

  // Store secret temporarily (not enabled until verified)
  await payload.update({
    collection: 'authors',
    id: user.id as string,
    data: {
      totpSecret: secret,
      totpRecoveryCodes: recoveryCodes,
      totpEnabled: false,
    },
  });

  return NextResponse.json({
    secret,
    uri,
    recoveryCodes,
  });
}
