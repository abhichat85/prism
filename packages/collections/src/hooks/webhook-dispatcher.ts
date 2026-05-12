import { createHmac, randomUUID } from 'node:crypto';
import type { CollectionAfterChangeHook, Payload } from 'payload';

const TIMEOUT_MS = 10_000;
const MAX_RESPONSE_BODY = 500;

type WebhookDoc = {
  id: number | string;
  url: string;
  secret?: string;
  events?: string[];
};

/**
 * Creates an afterChange hook that fans out to every enabled webhook for
 * the doc's tenant matching the event type, signing each delivery with the
 * webhook's own HMAC secret and writing a `webhook-deliveries` record per
 * attempt.
 *
 * Replaces the previous single-URL behaviour driven by `tenant.webhookUrl`.
 * `tenant.webhookUrl` and `tenant.webhookSecret` remain in the schema for
 * back-compat but are no longer read.
 *
 * Fire-and-forget: errors are logged, never thrown.
 */
export function createWebhookDispatcher(
  collectionSlug: string,
): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, req }) => {
    if (doc._status !== 'published' || previousDoc?._status === 'published') {
      return;
    }

    const tenantId =
      typeof doc.tenant === 'object' && doc.tenant !== null
        ? (doc.tenant as { id: string | number }).id
        : doc.tenant;

    if (!tenantId) return;

    const event = 'content.published';

    let webhooks: WebhookDoc[] = [];
    try {
      const result = await req.payload.find({
        collection: 'webhooks',
        where: {
          and: [
            { tenant: { equals: tenantId } },
            { enabled: { equals: true } },
            { events: { contains: event } },
          ],
        },
        depth: 0,
        limit: 100,
        overrideAccess: true,
      });
      webhooks = result.docs as WebhookDoc[];
    } catch (err) {
      console.error(
        `[webhook] Failed to query webhooks for tenant ${tenantId}:`,
        err instanceof Error ? err.message : err,
      );
    }

    // Tenant fanout
    if (webhooks.length > 0) {
      const bodyObj = {
        event,
        collection: collectionSlug,
        doc: {
          id: doc.id,
          slug: doc.slug,
          title: doc.title ?? doc.subject ?? doc.name,
        },
        publishedAt: doc.publishedAt,
        timestamp: new Date().toISOString(),
      };
      const body = JSON.stringify(bodyObj);

      await Promise.allSettled(
        webhooks.map((wh) =>
          deliverAndLog(req.payload, wh, event, bodyObj, body),
        ),
      );
    }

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
  };
}

async function deliverAndLog(
  payload: Payload,
  webhook: WebhookDoc,
  event: string,
  bodyObj: Record<string, unknown>,
  body: string,
): Promise<void> {
  const signature = `sha256=${createHmac('sha256', webhook.secret ?? '').update(body).digest('hex')}`;
  const deliveryId = randomUUID();

  try {
    const res = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-prism-signature': signature,
        'x-prism-event': event,
        'x-prism-delivery': deliveryId,
      },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const responseBody = (await res.text().catch(() => '')).slice(0, MAX_RESPONSE_BODY);

    await payload.create({
      collection: 'webhook-deliveries',
      data: {
        webhook: webhook.id as number,
        event,
        payloadJson: bodyObj,
        status: res.ok ? 'delivered' : 'failed',
        responseCode: res.status,
        responseBody,
        deliveredAt: new Date().toISOString(),
      },
      overrideAccess: true,
    });
    await payload.update({
      collection: 'webhooks',
      id: webhook.id as number,
      data: {
        lastDeliveredAt: new Date().toISOString(),
        lastStatus: String(res.status),
      },
      overrideAccess: true,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    try {
      await payload.create({
        collection: 'webhook-deliveries',
        data: {
          webhook: webhook.id as number,
          event,
          payloadJson: bodyObj,
          status: 'failed',
          error: message,
          deliveredAt: new Date().toISOString(),
        },
        overrideAccess: true,
      });
      await payload.update({
        collection: 'webhooks',
        id: webhook.id as number,
        data: {
          lastDeliveredAt: new Date().toISOString(),
          lastStatus: 'error',
        },
        overrideAccess: true,
      });
    } catch (logErr) {
      console.error(
        `[webhook] Failed to write delivery log for webhook ${webhook.id}:`,
        logErr instanceof Error ? logErr.message : logErr,
      );
    }
  }
}
