import { createQueueClient } from './client';
import {
  type AgentRunPayload,
  type EmbedDocumentPayload,
  JOB_TYPES,
} from './jobs';

/**
 * Trigger an embed-document job.
 *
 * - Daemon / queue mode: enqueues a pg-boss job for the worker to consume.
 * - Tick mode (`AGENT_WORKER_MODE === 'tick'`): runs the embed inline by
 *   importing the host's payload config. The `@payload-config` alias only
 *   resolves inside `apps/cms` (where this is invoked from). We compute the
 *   specifier at runtime so the agents package itself doesn't need the alias
 *   to typecheck.
 * - Skips silently if `DATABASE_URI` is not set (e.g. tests).
 */
export async function triggerEmbedJob(data: EmbedDocumentPayload): Promise<void> {
  const cs = process.env.DATABASE_URI;
  if (!cs) return;
  if (process.env.AGENT_WORKER_MODE === 'tick') {
    const { handleEmbedDocument } = await import('./handlers/embed-document');
    const { getPayload } = await import('payload');
    // Hide the alias from TS static analysis: the agents package can't resolve
    // `@payload-config`, but the CMS runtime (where tick mode runs) can.
    const configSpecifier = '@payload-config';
    const config = (await import(/* @vite-ignore */ configSpecifier)) as {
      default: Parameters<typeof getPayload>[0]['config'];
    };
    const payload = await getPayload({ config: config.default });
    await handleEmbedDocument({ payload, data });
    return;
  }
  const boss = await createQueueClient({ connectionString: cs });
  await boss.send(JOB_TYPES.EMBED_DOCUMENT, data);
}

type TriggerAgentRunArgs = {
  agentConfigId: number | string;
  tenantId: number | string;
  triggeredBy: 'manual' | 'cron';
};

/**
 * Trigger a generic agent-run pipeline.
 *
 * Creates an agent-jobs row (status='queued'), enqueues a pg-boss job, and
 * returns both ids so the caller can revalidate / link to the run record.
 *
 * Tick mode runs inline by importing the host's payload config (same pattern
 * as triggerEmbedJob).
 */
export async function triggerAgentRun(
  args: TriggerAgentRunArgs,
): Promise<{ jobId: string | null; agentJobId: string }> {
  const cs = process.env.DATABASE_URI;

  // Resolve the host's Payload client. In tick mode we use it directly; in
  // daemon mode we still need it to create the agent-jobs row.
  const { getPayload } = await import('payload');
  const configSpecifier = '@payload-config';
  const config = (await import(/* @vite-ignore */ configSpecifier)) as {
    default: Parameters<typeof getPayload>[0]['config'];
  };
  const payload = await getPayload({ config: config.default });

  const agentJob = await payload.create({
    collection: 'agent-jobs',
    data: {
      pipeline: 'agent-run' as const,
      status: 'queued' as const,
      agentConfig: args.agentConfigId as number,
      tenant: args.tenantId as number,
      steps: [
        {
          agent: 'agent-run',
          status: 'pending',
        },
      ],
    },
    overrideAccess: true,
  });

  const data: AgentRunPayload = {
    agentConfigId: args.agentConfigId,
    tenantId: args.tenantId,
    triggeredBy: args.triggeredBy,
    agentJobId: String(agentJob.id),
  };

  // Tick mode: run inline.
  if (process.env.AGENT_WORKER_MODE === 'tick') {
    const { handleAgentRun } = await import('../handlers/agent-run');
    await handleAgentRun({ payload, data });
    return { jobId: null, agentJobId: String(agentJob.id) };
  }

  // Disabled mode or missing DB: just leave the agent-job in queued status.
  if (!cs || process.env.AGENT_WORKER_MODE === 'disabled') {
    return { jobId: null, agentJobId: String(agentJob.id) };
  }

  const boss = await createQueueClient({ connectionString: cs });
  const jobId = await boss.send(JOB_TYPES.AGENT_RUN, data);
  return { jobId: jobId ?? null, agentJobId: String(agentJob.id) };
}
