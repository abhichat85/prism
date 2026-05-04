import PgBoss from 'pg-boss';

export interface QueueClientOptions {
  connectionString: string;
  schema?: string;
}

let singleton: PgBoss | null = null;

export async function createQueueClient(opts: QueueClientOptions): Promise<PgBoss> {
  if (singleton) return singleton;

  const boss = new PgBoss({
    connectionString: opts.connectionString,
    schema: opts.schema ?? 'prism_jobs',
    // Sensible defaults — overridable via env in worker
    archiveCompletedAfterSeconds: 60 * 60 * 24 * 7,
    deleteAfterDays: 14,
  });

  await boss.start();
  singleton = boss;
  return boss;
}

export function _resetClientForTests(): void {
  singleton = null;
}
