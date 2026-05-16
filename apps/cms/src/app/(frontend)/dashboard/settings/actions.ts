'use server';

import { revalidatePath } from 'next/cache';
import { getPayload } from 'payload';
import config from '@payload-config';
import { requireOperator } from '../_lib/requireOperator';

type WebhookEvent = 'content.published' | 'content.updated' | 'content.deleted';
const VALID_EVENTS: readonly WebhookEvent[] = [
  'content.published',
  'content.updated',
  'content.deleted',
] as const;

export async function createWebhookAction(data: {
  url: string;
  events: string[];
  description?: string;
}): Promise<void> {
  const { tenant } = await requireOperator();
  const cleanEvents = data.events.filter((e): e is WebhookEvent =>
    (VALID_EVENTS as readonly string[]).includes(e),
  );
  if (cleanEvents.length === 0) {
    throw new Error('At least one event must be selected.');
  }
  if (!data.url || !data.url.trim()) {
    throw new Error('URL is required.');
  }
  const payload = await getPayload({ config });
  await payload.create({
    collection: 'webhooks',
    data: {
      tenant: tenant.id,
      url: data.url.trim(),
      events: cleanEvents,
      description: data.description?.trim() || null,
      enabled: true,
    },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/settings');
}

export async function toggleWebhookAction(id: number, enabled: boolean): Promise<void> {
  await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'webhooks',
    id,
    data: { enabled },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/settings');
}

export async function deleteWebhookAction(id: number): Promise<void> {
  await requireOperator();
  const payload = await getPayload({ config });
  await payload.delete({ collection: 'webhooks', id, overrideAccess: true });
  revalidatePath('/dashboard/settings');
}

// ── Agent Config ───────────────────────────────────────────────────────

export async function updateAgentConfigAction(
  agentConfig: Record<string, unknown>,
): Promise<void> {
  const { tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'tenants',
    id: tenant.id,
    data: { agentConfig },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/settings');
}

// ── Resend Email Config ────────────────────────────────────────────────

export async function updateResendConfigAction(data: {
  resendApiKey?: string;
  fromEmail?: string;
  fromName?: string;
  replyToEmail?: string;
}): Promise<void> {
  const { tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'tenants',
    id: tenant.id,
    data,
    overrideAccess: true,
  });
  revalidatePath('/dashboard/settings');
}
