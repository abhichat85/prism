'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';

export type AgentSaveData = {
  name: string;
  description?: string;
  prompt?: string;
  model?: string;
  trigger?: string;
  cronSchedule?: string;
};

type AgentModel = 'claude-sonnet' | 'claude-opus' | 'claude-haiku';
type AgentTrigger = 'manual' | 'cron' | 'event';

const VALID_MODELS: AgentModel[] = ['claude-sonnet', 'claude-opus', 'claude-haiku'];
const VALID_TRIGGERS: AgentTrigger[] = ['manual', 'cron', 'event'];

function toModel(v?: string): AgentModel {
  return VALID_MODELS.includes(v as AgentModel) ? (v as AgentModel) : 'claude-sonnet';
}

function toTrigger(v?: string): AgentTrigger {
  return VALID_TRIGGERS.includes(v as AgentTrigger) ? (v as AgentTrigger) : 'manual';
}

export async function saveAgentAction(
  id: number | undefined,
  data: AgentSaveData,
): Promise<void> {
  const payload = await getPayload({ config });

  const updateData = {
    name: data.name,
    description: data.description ?? null,
    prompt: data.prompt ?? null,
    model: toModel(data.model),
    trigger: toTrigger(data.trigger),
    cronSchedule: data.cronSchedule ?? null,
  };

  if (id !== undefined) {
    await payload.update({
      collection: 'agents-config',
      id,
      data: updateData,
      overrideAccess: true,
    });
  } else {
    await payload.create({
      collection: 'agents-config',
      data: {
        ...updateData,
        type: 'brief-writer',
        status: 'idle',
      },
      overrideAccess: true,
    });
  }

  revalidatePath('/dashboard/agents');
  revalidatePath('/dashboard/command');
}

export async function runAgentAction(id: number): Promise<void> {
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'agents-config',
    id,
    data: { status: 'running' as const, lastRunAt: new Date().toISOString() },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/agents');
  revalidatePath('/dashboard/command');
}
