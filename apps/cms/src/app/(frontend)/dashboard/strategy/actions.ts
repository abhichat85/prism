'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { requireOperator } from '../_lib/requireOperator';

export async function updatePillarsAction(
  strategyId: number,
  pillars: Array<{ name: string; weight: number; description?: string }>,
): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { pillars },
    overrideAccess: true,
  });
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
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'strategy',
    id: strategyId,
    data: { voiceTraits: traits },
    overrideAccess: true,
  });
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

export async function createStrategyAction(data: {
  brandStatement?: string;
}): Promise<{ id: number }> {
  await requireOperator();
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
  revalidatePath('/dashboard/strategy');
  return { id: doc.id as number };
}
