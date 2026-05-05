import { createQueueClient } from './client';
import { type EmbedDocumentPayload, JOB_TYPES } from './jobs';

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
