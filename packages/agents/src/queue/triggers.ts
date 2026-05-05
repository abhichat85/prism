import { createQueueClient } from './client';
import { type EmbedDocumentPayload, JOB_TYPES } from './jobs';

/**
 * Trigger an embed-document job.
 *
 * - Daemon / queue mode: enqueues a pg-boss job for the worker to consume.
 * - Tick mode (`AGENT_WORKER_MODE === 'tick'`): runs the embed inline by
 *   importing the host's payload config. The `@payload-config` alias only
 *   resolves inside `apps/cms` (where this is invoked from), so the
 *   ts-expect-error below is intentional — typecheck in the agents package
 *   itself cannot see that alias.
 * - Skips silently if `DATABASE_URI` is not set (e.g. tests).
 */
export async function triggerEmbedJob(data: EmbedDocumentPayload): Promise<void> {
  const cs = process.env.DATABASE_URI;
  if (!cs) return;
  if (process.env.AGENT_WORKER_MODE === 'tick') {
    const { handleEmbedDocument } = await import('./handlers/embed-document');
    const { getPayload } = await import('payload');
    // @ts-expect-error — `@payload-config` is an alias defined only in apps/cms;
    // tick mode is only ever invoked from inside the CMS runtime where it resolves.
    const config = await import('@payload-config');
    const payload = await getPayload({ config: config.default });
    await handleEmbedDocument({ payload, data });
    return;
  }
  const boss = await createQueueClient({ connectionString: cs });
  await boss.send(JOB_TYPES.EMBED_DOCUMENT, data);
}
