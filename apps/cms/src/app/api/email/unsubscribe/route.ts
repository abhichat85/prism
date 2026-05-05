import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import { createHmac } from 'node:crypto';

function verifyUnsubscribeToken(token: string, secret: string): string | null {
  try {
    const [emailB64, sig] = token.split('.');
    if (!emailB64 || !sig) return null;
    const email = Buffer.from(emailB64, 'base64url').toString('utf-8');
    const expected = createHmac('sha256', secret).update(email).digest('base64url');
    if (sig !== expected) return null;
    return email;
  } catch {
    return null;
  }
}

export function generateUnsubscribeToken(email: string, secret: string): string {
  const emailB64 = Buffer.from(email).toString('base64url');
  const sig = createHmac('sha256', secret).update(email).digest('base64url');
  return `${emailB64}.${sig}`;
}

export async function GET(req: NextRequest) {
  const payload = await getPayload({ config });
  const token = req.nextUrl.searchParams.get('token');

  if (!token) {
    return new NextResponse('Missing token', { status: 400 });
  }

  const secret = process.env.UNSUBSCRIBE_SECRET ?? process.env.PAYLOAD_SECRET ?? '';
  const email = verifyUnsubscribeToken(token, secret);

  if (!email) {
    return new NextResponse('Invalid or expired token', { status: 400 });
  }

  try {
    const existing = await payload.find({
      collection: 'subscribers',
      where: { email: { equals: email } },
      limit: 1,
    });

    if (existing.docs[0]) {
      await payload.update({
        collection: 'subscribers',
        id: existing.docs[0].id as string,
        data: {
          status: 'unsubscribed',
          unsubscribedAt: new Date().toISOString(),
        },
      });
    }

    return new NextResponse(
      `<html><body><h1>Unsubscribed</h1><p>${email} has been removed from our mailing list.</p></body></html>`,
      { headers: { 'Content-Type': 'text/html' } },
    );
  } catch {
    return new NextResponse('Server error', { status: 500 });
  }
}
