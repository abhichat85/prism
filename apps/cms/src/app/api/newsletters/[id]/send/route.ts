import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';
import config from '@payload-config';
import { ResendService } from '@prism/agents/email/resend-service';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const payload = await getPayload({ config });

  // Auth check
  const apiKey = req.headers.get('x-prism-api-key') ?? req.headers.get('authorization')?.replace('Bearer ', '');
  if (!apiKey?.startsWith('prag_')) {
    return NextResponse.json({ error: 'Write key required' }, { status: 401 });
  }

  // Find newsletter
  const newsletter = await payload.findByID({ collection: 'newsletters', id, depth: 1 });
  if (!newsletter) {
    return NextResponse.json({ error: 'Newsletter not found' }, { status: 404 });
  }

  if (newsletter.sentAt) {
    return NextResponse.json({ error: 'Newsletter already sent' }, { status: 409 });
  }

  // Resolve tenant
  const tenantId =
    typeof newsletter.tenant === 'object' && newsletter.tenant !== null
      ? (newsletter.tenant as { id: string | number }).id
      : newsletter.tenant;
  const tenant = await payload.findByID({ collection: 'tenants', id: String(tenantId), depth: 0 });

  if (!tenant?.resendApiKey) {
    return NextResponse.json({ error: 'Tenant has no Resend API key configured' }, { status: 400 });
  }

  // Get active subscribers
  const subscribers = await payload.find({
    collection: 'subscribers',
    where: {
      tenant: { equals: tenantId },
      status: { equals: 'active' },
    },
    limit: 10000,
    depth: 0,
  });

  if (subscribers.docs.length === 0) {
    return NextResponse.json({ error: 'No active subscribers for this tenant' }, { status: 400 });
  }

  // Send via Resend
  const service = new ResendService({
    apiKey: tenant.resendApiKey as string,
    fromEmail: (tenant.fromEmail as string) ?? `newsletter@${tenant.domain}`,
    fromName: (tenant.fromName as string) ?? tenant.name,
    replyTo: tenant.replyToEmail as string | undefined,
  });

  const recipients = subscribers.docs.map((s) => s.email as string);
  const subject = newsletter.subject as string;
  // Convert rich text to simple HTML (for now, use a placeholder — real rendering comes later)
  const html = `<h1>${subject}</h1><p>${newsletter.preheader ?? ''}</p><p>Read the full newsletter in your browser.</p>`;

  const result = await service.sendBatch(recipients, subject, html, {
    unsubscribeUrl: `https://${tenant.domain}/unsubscribe`,
  });

  // Update newsletter with sent status
  await payload.update({
    collection: 'newsletters',
    id,
    data: {
      sentAt: new Date().toISOString(),
      recipientCount: result.sent,
    },
  });

  return NextResponse.json({
    ok: true,
    sent: result.sent,
    failed: result.failed,
  });
}
