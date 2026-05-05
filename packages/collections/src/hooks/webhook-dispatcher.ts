import { createHmac, randomUUID } from 'node:crypto';
import type { CollectionAfterChangeHook } from 'payload';

/**
 * Creates an afterChange hook that fires a signed webhook
 * when `_status` transitions to `published`.
 *
 * Fire-and-forget: errors are logged, never thrown.
 */
export function createWebhookDispatcher(
  collectionSlug: string,
): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, req }) => {
    // Only fire on transition to published
    if (doc._status !== 'published' || previousDoc?._status === 'published') {
      return;
    }

    // Resolve tenant ID
    const tenantId =
      typeof doc.tenant === 'object' && doc.tenant !== null
        ? (doc.tenant as { id: string }).id
        : doc.tenant;

    if (!tenantId) return;

    try {
      const tenant = await req.payload.findByID({
        collection: 'tenants',
        id: tenantId,
        depth: 0,
      });

      if (!tenant?.webhookUrl) return;

      const payload = JSON.stringify({
        event: 'content.published',
        collection: collectionSlug,
        tenant: tenant.slug,
        doc: {
          id: doc.id,
          slug: doc.slug,
          title: doc.title ?? doc.subject ?? doc.name,
        },
        publishedAt: doc.publishedAt,
        timestamp: new Date().toISOString(),
      });

      const signature = `sha256=${createHmac('sha256', tenant.webhookSecret ?? '').update(payload).digest('hex')}`;

      await fetch(tenant.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-prism-signature': signature,
          'x-prism-event': 'content.published',
          'x-prism-delivery': randomUUID(),
        },
        body: payload,
        signal: AbortSignal.timeout(10_000),
      });

      // Phase 3: Queue an embed-document job for semantic search indexing.
      // The agents package isn't directly imported here to keep the collections
      // package free of @prism/agents — instead we use a dynamic import and
      // skip silently if it's unavailable (e.g. tests, or when
      // AGENT_WORKER_MODE=disabled).
      if (process.env.AGENT_WORKER_MODE !== 'disabled') {
        try {
          const { triggerEmbedJob } = await import('@prism/agents/queue/triggers');
          await triggerEmbedJob({
            docId: String(doc.id),
            collection: collectionSlug,
            tenantId: String(tenantId),
          });
        } catch (err) {
          req.payload?.logger?.warn?.({
            err,
            msg: 'Failed to queue embed-document job (non-fatal)',
          });
        }
      }
    } catch (err) {
      // Fire-and-forget — log but never throw
      console.error(
        `[webhook] Failed to deliver ${collectionSlug} publish event for doc ${doc.id}:`,
        err instanceof Error ? err.message : err,
      );
    }
  };
}
