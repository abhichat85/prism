'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { triggerAgentRun } from '@prism/agents/queue/triggers';
import { requireOperator } from '../_lib/requireOperator';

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
  const { user, tenant } = await requireOperator();
  const payload = await getPayload({ config });

  const updateData = {
    name: data.name,
    description: data.description ?? null,
    prompt: data.prompt ?? null,
    model: toModel(data.model),
    trigger: toTrigger(data.trigger),
    cronSchedule: data.cronSchedule ?? null,
  };

  let docId = id;
  if (id !== undefined) {
    await payload.update({
      collection: 'agents-config',
      id,
      data: updateData,
      overrideAccess: true,
    });
  } else {
    const created = await payload.create({
      collection: 'agents-config',
      data: {
        ...updateData,
        type: 'brief-writer',
        status: 'idle',
      },
      overrideAccess: true,
    });
    docId = created.id as number;
  }

  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: user.id,
        actorType: 'human',
        action: id !== undefined ? 'update' : 'create',
        collection: 'agents-config',
        docId: String(docId ?? 'new'),
        docTitle: data.name,
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
        newValue: updateData,
      },
      overrideAccess: true,
    });
  } catch { /* audit failure is never fatal */ }

  revalidatePath('/dashboard/agents');
  revalidatePath('/dashboard/command');
}

export async function runAgentAction(id: number): Promise<void> {
  const { tenant } = await requireOperator();
  const payload = await getPayload({ config });

  // Optimistic UI hint — status flips to running immediately
  await payload.update({
    collection: 'agents-config',
    id,
    data: { status: 'running' as const },
    overrideAccess: true,
  });

  const result = await triggerAgentRun({
    agentConfigId: id,
    tenantId: tenant.id,
    triggeredBy: 'manual',
  });

  // Write audit event
  try {
    await payload.create({
      collection: 'audit-events',
      data: {
        actor: tenant.id,
        actorType: 'human',
        action: 'create',
        collection: 'agent-jobs',
        docId: String(result.agentJobId),
        docTitle: `Agent run #${result.agentJobId}`,
        tenantId: String(tenant.id),
        timestamp: new Date().toISOString(),
      },
      overrideAccess: true,
    });
  } catch { /* non-fatal */ }

  revalidatePath('/dashboard/agents');
  revalidatePath('/dashboard/command');
}
