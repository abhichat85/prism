import type { Payload } from 'payload';
import { createQueueClient } from './client';
import { JOB_TYPES } from './jobs';

interface Args {
  payload: Payload;
  connectionString?: string;
}

interface TenantDoc {
  id: string | number;
  dailyStrategyScan?: boolean;
  strategyScanCron?: string;
}

interface AgentConfigDoc {
  id: string | number;
  name?: string;
  trigger?: 'manual' | 'cron' | 'event' | null;
  cronSchedule?: string | null;
  tenant?: string | number | { id: string | number } | null;
}

type SchedulableBoss = {
  schedule: (q: string, cron: string, data: object, opts: object) => Promise<void>;
};

export async function registerSchedules(args: Args): Promise<number> {
  const cs = args.connectionString ?? process.env.DATABASE_URI;
  if (!cs) return 0;
  const boss = (await createQueueClient({ connectionString: cs })) as unknown as SchedulableBoss;

  const tenants = await args.payload.find({
    collection: 'tenants',
    limit: 1000,
    depth: 0,
  });

  let scheduled = 0;

  // Per-tenant strategy scans (existing behaviour)
  for (const t of tenants.docs as TenantDoc[]) {
    if (!t.dailyStrategyScan) continue;
    const cron = t.strategyScanCron ?? '0 6 * * *';
    try {
      await boss.schedule(
        JOB_TYPES.STRATEGY_SCAN,
        cron,
        { tenantId: String(t.id) },
        { tz: 'UTC' },
      );
      scheduled++;
    } catch (err) {
      args.payload.logger?.warn?.({
        err,
        msg: `Failed to schedule strategy scan for tenant ${t.id} (cron: ${cron})`,
      });
    }
  }

  // Per-agent cron schedules (new)
  scheduled += await registerAgentCrons(args.payload, boss, tenants.docs as TenantDoc[]);

  return scheduled;
}

async function registerAgentCrons(
  payload: Payload,
  boss: SchedulableBoss,
  tenants: TenantDoc[],
): Promise<number> {
  let scheduled = 0;
  const fallbackTenantId = tenants[0]?.id;

  try {
    const cronAgents = await payload.find({
      collection: 'agents-config',
      where: { trigger: { equals: 'cron' } },
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    });

    for (const agent of cronAgents.docs as AgentConfigDoc[]) {
      const cron = agent.cronSchedule?.trim();
      if (!cron) continue;

      let tenantId: string | number | undefined;
      if (agent.tenant) {
        tenantId =
          typeof agent.tenant === 'object' && agent.tenant !== null
            ? (agent.tenant as { id: string | number }).id
            : agent.tenant;
      } else {
        tenantId = fallbackTenantId;
      }
      if (!tenantId) {
        payload.logger?.warn?.(
          `agent ${agent.id}: no tenant available, skipping cron registration`,
        );
        continue;
      }

      const queueName = `${JOB_TYPES.AGENT_RUN}-${agent.id}`;
      try {
        await boss.schedule(
          queueName,
          cron,
          {
            agentConfigId: agent.id,
            tenantId,
            triggeredBy: 'cron' as const,
            // agentJobId is created by the worker before invoking the handler
            // for cron-triggered jobs; here we provide a placeholder. The worker
            // dispatches via pg-boss → handler, which creates its own row when
            // missing. (See handler defensive path.)
            agentJobId: '',
          },
          { tz: 'UTC' },
        );
        scheduled++;
      } catch (err) {
        payload.logger?.warn?.({
          err,
          msg: `Failed to schedule agent ${agent.id} cron "${cron}" — likely invalid expression`,
        });
      }
    }
  } catch (err) {
    payload.logger?.warn?.({
      err,
      msg: 'Failed to query agents-config for cron registration',
    });
  }
  return scheduled;
}
