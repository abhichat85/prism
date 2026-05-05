import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';

interface ResendWebhookEvent {
  type: 'email.bounced' | 'email.complained' | 'email.delivered';
  data: {
    email_id: string;
    to: string[];
    bounce?: { type: 'hard' | 'soft' };
  };
}

export async function POST(req: NextRequest) {
  const payload = await getPayload({ config });

  let event: ResendWebhookEvent;
  try {
    event = (await req.json()) as ResendWebhookEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!event.type || !event.data?.to?.length) {
    return NextResponse.json({ error: 'Invalid event format' }, { status: 400 });
  }

  if (event.type === 'email.bounced') {
    for (const email of event.data.to) {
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
              status: 'bounced',
              bounceType: event.data.bounce?.type ?? 'hard',
            },
          });
        }
      } catch {
        // Best-effort — don't fail the whole webhook
      }
    }
  }

  return NextResponse.json({ ok: true });
}
