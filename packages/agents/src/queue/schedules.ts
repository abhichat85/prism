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

export async function registerSchedules(args: Args): Promise<number> {
  const cs = args.connectionString ?? process.env.DATABASE_URI;
  if (!cs) return 0;
  const boss = await createQueueClient({ connectionString: cs });

  const tenants = await args.payload.find({
    collection: 'tenants',
    limit: 1000,
    depth: 0,
  });

  let scheduled = 0;
  for (const t of tenants.docs as TenantDoc[]) {
    if (!t.dailyStrategyScan) continue;
    const cron = t.strategyScanCron ?? '0 6 * * *';
    await (
      boss as never as {
        schedule: (q: string, cron: string, data: object, opts: object) => Promise<void>;
      }
    ).schedule(JOB_TYPES.STRATEGY_SCAN, cron, { tenantId: String(t.id) }, { tz: 'UTC' });
    scheduled++;
  }
  return scheduled;
}
