'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { requireOperator } from '../../_lib/requireOperator';

export async function sendNewsletterAction(
  newsletterId: number,
): Promise<{ sent: number; failed: number }> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  // 1. Fetch newsletter
  const newsletter = (await payload.findByID({
    collection: 'newsletters',
    id: newsletterId,
    depth: 0,
    overrideAccess: true,
  })) as {
    id: number;
    subject?: string;
    preheader?: string;
    body?: unknown;
    sentAt?: string;
  };

  if (newsletter.sentAt) {
    throw new Error('Newsletter already sent');
  }

  // 2. Fetch tenant for Resend config
  const tenantDoc = (await payload.findByID({
    collection: 'tenants',
    id: tenant.id,
    overrideAccess: true,
  })) as {
    id: number;
    name?: string;
    resendApiKey?: string;
    fromEmail?: string;
    fromName?: string;
    replyToEmail?: string;
  };

  if (!tenantDoc.resendApiKey || !tenantDoc.fromEmail) {
    throw new Error(
      'Resend not configured. Set resendApiKey and fromEmail in tenant settings.',
    );
  }

  // 3. Get active subscribers
  const subscribers = await payload.find({
    collection: 'subscribers',
    where: { status: { equals: 'active' } },
    limit: 10000,
    depth: 0,
    overrideAccess: true,
  });
  const emails = (subscribers.docs as Array<{ email?: string }>)
    .map((s) => s.email)
    .filter(Boolean) as string[];

  if (emails.length === 0) {
    throw new Error('No active subscribers found');
  }

  // 4. Convert richText body to simple HTML (basic extraction)
  // In production this would use a Lexical-to-HTML serializer
  const bodyHtml =
    typeof newsletter.body === 'string'
      ? newsletter.body
      : `<div>${JSON.stringify(newsletter.body)}</div>`;

  // 5. Send via ResendService
  const { ResendService } = await import(
    '@prism/agents/email/resend-service'
  );
  const resend = new ResendService({
    apiKey: tenantDoc.resendApiKey,
    fromEmail: tenantDoc.fromEmail,
    fromName: tenantDoc.fromName || tenantDoc.name,
    replyTo: tenantDoc.replyToEmail,
  });

  const result = await resend.sendBatch(
    emails,
    newsletter.subject ?? 'Newsletter',
    bodyHtml,
  );

  // 6. Update newsletter with sentAt and recipientCount
  await payload.update({
    collection: 'newsletters',
    id: newsletterId,
    data: {
      sentAt: new Date().toISOString(),
      recipientCount: result.sent,
    },
    overrideAccess: true,
  });

  // 7. Audit event
  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'send',
        collection: 'newsletters',
        docId: String(newsletterId),
        docTitle: newsletter.subject ?? 'Untitled',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { sent: result.sent, failed: result.failed },
      },
      overrideAccess: true,
    });
  } catch {
    /* audit failure is never fatal */
  }

  revalidatePath('/dashboard/newsletters');
  revalidatePath(`/dashboard/newsletters/${newsletterId}`);
  return { sent: result.sent, failed: result.failed };
}

export async function getNewsletterDetail(id: number) {
  const payload = await getPayload({ config });
  const doc = await payload.findByID({
    collection: 'newsletters',
    id,
    depth: 1,
    overrideAccess: true,
  });

  // Get active subscriber count
  const subs = await payload.find({
    collection: 'subscribers',
    where: { status: { equals: 'active' } },
    limit: 0,
    overrideAccess: true,
  });

  return { newsletter: doc, activeSubscribers: subs.totalDocs };
}
