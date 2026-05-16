'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { requireOperator } from '../_lib/requireOperator';

export async function addSubscriberAction(data: {
  email: string;
  source?: string;
}): Promise<{ success: boolean; error?: string }> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  try {
    await payload.create({
      collection: 'subscribers',
      data: {
        email: data.email.trim().toLowerCase(),
        status: 'active',
        source: data.source ?? 'manual',
        subscribedAt: new Date().toISOString(),
      },
      overrideAccess: true,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to add subscriber';
    return { success: false, error: message };
  }

  // Audit event
  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'create',
        collection: 'subscribers',
        docId: data.email,
        docTitle: data.email,
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
      },
      overrideAccess: true,
    });
  } catch { /* non-fatal */ }

  revalidatePath('/dashboard/subscribers');
  return { success: true };
}
