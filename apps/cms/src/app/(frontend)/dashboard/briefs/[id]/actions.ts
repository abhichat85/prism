'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { triggerContentPipeline } from '@prism/agents';
import { requireOperator } from '../../_lib/requireOperator';

export async function approveBriefAction(id: number): Promise<{ jobId?: string }> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  // 1. Set brief status to 'approved' (triggerContentPipeline checks this)
  const brief = await payload.update({
    collection: 'content-briefs',
    id,
    data: { status: 'approved' },
    overrideAccess: true,
  }) as { id: number; title?: string };

  // 2. Trigger the full AI content pipeline
  let jobId: string | undefined;
  try {
    jobId = await triggerContentPipeline({
      payload,
      briefId: String(id),
    });
  } catch (err) {
    // Pipeline queueing failed — brief is still approved, operator can retry
    // Don't throw: a queued brief with no job is better than a failed action
    console.error('[approveBriefAction] triggerContentPipeline failed:', err);
  }

  // 3. Write audit event (non-fatal)
  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'update',
        collection: 'content-briefs',
        docId: String(id),
        docTitle: brief.title ?? 'Untitled brief',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { status: 'approved', pipelineTriggered: !!jobId },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/briefs');
  revalidatePath(`/dashboard/briefs/${id}`);
  revalidatePath('/dashboard/jobs');
  return { jobId };
}

export async function rejectBriefAction(id: number): Promise<void> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  const brief = await payload.update({
    collection: 'content-briefs',
    id,
    data: { status: 'dismissed' },
    overrideAccess: true,
  }) as { id: number; title?: string };

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'update',
        collection: 'content-briefs',
        docId: String(id),
        docTitle: brief.title ?? 'Untitled brief',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { status: 'dismissed' },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/briefs');
  revalidatePath(`/dashboard/briefs/${id}`);
}

export async function saveBriefAction(
  id: number,
  data: {
    title?: string;
    topic?: string;
    targetAudience?: string;
    keyPoints?: string;
    keywords?: Array<{ keyword: string }>;
    tone?: string;
    targetCollection?: string;
  },
): Promise<void> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'content-briefs',
    id,
    data,
    overrideAccess: true,
  });

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'update',
        collection: 'content-briefs',
        docId: String(id),
        docTitle: data.title ?? 'Untitled brief',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: data,
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath(`/dashboard/briefs/${id}`);
}
