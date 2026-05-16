'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { requireOperator } from '../_lib/requireOperator';
import { createQueueClient, JOB_TYPES } from '@prism/agents';

export async function updatePillarsAction(
  strategyId: number,
  pillars: Array<{ name: string; weight: number; description?: string }>,
): Promise<void> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { pillars },
    overrideAccess: true,
  });

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'update',
        collection: 'strategy',
        docId: String(strategyId),
        docTitle: 'Strategy',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { pillars },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/strategy');
}

export async function addPillarAction(
  strategyId: number,
  pillar: { name: string; weight: number; description?: string },
): Promise<void> {
  const payload = await getPayload({ config });
  const existing = await payload.findByID({
    collection: 'strategy',
    id: strategyId,
    overrideAccess: true,
  });
  const currentPillars =
    ((existing as unknown as Record<string, unknown>).pillars as Array<{
      name: string;
      weight: number;
      description?: string;
    }>) ?? [];
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { pillars: [...currentPillars, pillar] },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/strategy');
}

export async function removePillarAction(
  strategyId: number,
  pillarIndex: number,
): Promise<void> {
  const payload = await getPayload({ config });
  const existing = await payload.findByID({
    collection: 'strategy',
    id: strategyId,
    overrideAccess: true,
  });
  const currentPillars =
    ((existing as unknown as Record<string, unknown>).pillars as Array<{
      name: string;
      weight: number;
      description?: string;
    }>) ?? [];
  const updated = currentPillars.filter((_, i) => i !== pillarIndex);
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { pillars: updated },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/strategy');
}

export async function updateVoiceTraitsAction(
  strategyId: number,
  traits: Array<{ trait: string }>,
): Promise<void> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { voiceTraits: traits },
    overrideAccess: true,
  });

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'update',
        collection: 'strategy',
        docId: String(strategyId),
        docTitle: 'Strategy',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { voiceTraits: traits },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/strategy');
}

export async function addVoiceTraitAction(
  strategyId: number,
  trait: string,
): Promise<void> {
  const payload = await getPayload({ config });
  const existing = await payload.findByID({
    collection: 'strategy',
    id: strategyId,
    overrideAccess: true,
  });
  const currentTraits =
    ((existing as unknown as Record<string, unknown>).voiceTraits as Array<{
      trait: string;
    }>) ?? [];
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { voiceTraits: [...currentTraits, { trait }] },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/strategy');
}

export async function removeVoiceTraitAction(
  strategyId: number,
  traitIndex: number,
): Promise<void> {
  const payload = await getPayload({ config });
  const existing = await payload.findByID({
    collection: 'strategy',
    id: strategyId,
    overrideAccess: true,
  });
  const currentTraits =
    ((existing as unknown as Record<string, unknown>).voiceTraits as Array<{
      trait: string;
    }>) ?? [];
  const updated = currentTraits.filter((_, i) => i !== traitIndex);
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { voiceTraits: updated },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/strategy');
}

export async function updateBrandStatementAction(
  strategyId: number,
  text: string,
): Promise<void> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  // Create a minimal Lexical root structure
  const brandStatement = {
    root: {
      type: 'root',
      children: [{
        type: 'paragraph',
        children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
      }],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  };

  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { brandStatement },
    overrideAccess: true,
  });

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'update',
        collection: 'strategy',
        docId: String(strategyId),
        docTitle: 'Strategy',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { brandStatement: text },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/strategy');
}

export async function triggerStrategyScanAction(): Promise<{ jobId?: string }> {
  const { user, tenant } = await requireOperator();

  try {
    const cs = process.env.DATABASE_URI;
    if (!cs) throw new Error('DATABASE_URI not set');
    const boss = await createQueueClient({ connectionString: cs });
    const id = await boss.send(JOB_TYPES.STRATEGY_SCAN, { tenantId: String(tenant.id) });

    // Audit event
    const payload = await getPayload({ config });
    try {
      await payload.create({
        collection: 'audit-events',
        data: {
          actor: user.id,
          actorType: 'human',
          action: 'create',
          collection: 'agent-jobs',
          docId: id ?? 'unknown',
          docTitle: 'Strategy scan',
          tenantId: String(tenant.id),
          timestamp: new Date().toISOString(),
          newValue: { pipeline: 'strategy-scan' },
        },
        overrideAccess: true,
      });
    } catch { /* audit failure is never fatal */ }

    revalidatePath('/dashboard/strategy');
    revalidatePath('/dashboard/jobs');
    return { jobId: id ?? undefined };
  } catch (err) {
    console.error('[triggerStrategyScanAction]', err);
    return {};
  }
}

export async function createStrategyAction(data: {
  brandStatement?: string;
}): Promise<{ id: number }> {
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });
  const doc = await payload.create({
    collection: 'strategy',
    data: {
      name: 'Strategy',
      pillars: [],
      voiceTraits: [],
    },
    overrideAccess: true,
  });

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: 'create',
        collection: 'strategy',
        docId: String(doc.id),
        docTitle: 'Strategy',
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: { name: 'Strategy', pillars: [], voiceTraits: [] },
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/strategy');
  return { id: doc.id as number };
}
