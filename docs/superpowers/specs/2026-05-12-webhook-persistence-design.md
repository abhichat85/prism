# Webhook Persistence + Delivery Log — Design

**Date:** 2026-05-12
**Status:** Approved
**Owner:** Operator dashboard

## Goal

Replace `tenants.webhookUrl` (one URL per tenant) with multi-webhook support: each tenant can register many endpoints, each scoped to specific event types, each with its own HMAC secret. Add a `webhook-deliveries` collection that records every POST attempt for observability. The existing dispatcher hook learns to fan out instead of fire a single endpoint.

## Non-goals

- Retry-with-backoff on 5xx (pg-boss could do this later; deferred per Q2=B answer)
- Webhook signing version 2 (SHA-512, signing headers, replay protection) — keep current HMAC-SHA256
- A test/replay UI (operator-side "send test event" button) — deferred
- Migration of existing `tenant.webhookUrl` values (leave for back-compat; ad-hoc seed script if needed)
- Per-event payload customization — events all use the same shape the dispatcher already emits

## Architecture

```
Post published
  → afterChange hook (existing webhook-dispatcher)
    → find all webhooks for tenant matching event
    → for each:
      → sign payload with that webhook's secret
      → POST (fire-and-forget, 10s timeout)
      → write webhook-delivery record (success or failure)
      → update webhook.lastDeliveredAt + lastStatus
```

## New collections

### `webhooks`

`packages/collections/src/webhooks.ts`:

| Field | Type | Required | Notes |
|---|---|---|---|
| `tenant` | relationship → tenants | yes | tenant scoping |
| `url` | text | yes | validated as URL via custom `validate` function |
| `events` | select, hasMany | yes | options: `content.published`, `content.updated`, `content.deleted` |
| `enabled` | checkbox | no | default `true` |
| `description` | text | no | operator-facing label |
| `secret` | text | no, auto-generated | hex string, generated in `beforeChange` on create |
| `lastDeliveredAt` | date | no | last POST attempt (success or failure) |
| `lastStatus` | text | no | last result, e.g. `"200"`, `"timeout"`, `"500"`, `"error"` |

Access:
- `read`: `tenantScopedRead`
- `create`/`update`/`delete`: `tenantScopedWrite` (admin/editor only)

Hooks:
- `beforeChange` (operation: `create`): generate `secret` if not provided — `crypto.randomBytes(32).toString('hex')`

### `webhook-deliveries`

`packages/collections/src/webhook-deliveries.ts`:

| Field | Type | Required | Notes |
|---|---|---|---|
| `webhook` | relationship → webhooks | yes | source webhook |
| `event` | text | yes | event name |
| `payloadJson` | json | yes | the body we sent |
| `status` | select | yes | `delivered` / `failed` |
| `responseCode` | number | no | HTTP code (null on timeout/network error) |
| `responseBody` | text | no | truncated to 500 chars |
| `error` | text | no | exception message (network/timeout) |
| `deliveredAt` | date | yes | when the POST resolved |

Access:
- `read`: `isAdmin` (admin-only — same as audit-events)
- `create`: dispatcher only (via `overrideAccess: true`)
- `update` / `delete`: never (immutable log)

Indexes:
- `(webhook, deliveredAt DESC)` — for "last N deliveries per webhook" queries

Both collections registered in `packages/collections/src/index.ts`.

## Modified dispatcher

`packages/collections/src/hooks/webhook-dispatcher.ts`:

Replace the existing single-URL fetch with a fan-out:

```ts
import crypto from 'node:crypto';
import { randomUUID } from 'node:crypto';
import type { CollectionAfterChangeHook } from 'payload';

const TIMEOUT_MS = 10_000;

export const webhookDispatcher: CollectionAfterChangeHook = async ({
  doc, previousDoc, collection, operation, req,
}) => {
  if (operation !== 'update') return doc;
  const wasPublished = previousDoc?._status === 'published';
  const isPublished = doc._status === 'published';
  if (wasPublished || !isPublished) return doc;

  const event = 'content.published';
  const tenantId = typeof doc.tenant === 'object' ? doc.tenant.id : doc.tenant;
  if (!tenantId) return doc;

  const { docs: webhooks } = await req.payload.find({
    collection: 'webhooks',
    where: {
      and: [
        { tenant: { equals: tenantId } },
        { enabled: { equals: true } },
        { events: { contains: event } },
      ],
    },
    overrideAccess: true,
  });

  if (webhooks.length === 0) return doc;

  await Promise.allSettled(
    webhooks.map((wh) => deliverAndLog(req.payload, wh, event, doc, collection.slug))
  );

  // existing embed-document trigger stays — unrelated to this spec
  return doc;
};

function hmacSign(body: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}

async function deliverAndLog(payload, webhook, event, doc, collectionSlug) {
  const bodyObj = {
    event,
    collection: collectionSlug,
    doc: { id: doc.id, slug: doc.slug, title: doc.title },
    publishedAt: doc.publishedAt ?? new Date().toISOString(),
    timestamp: new Date().toISOString(),
  };
  const body = JSON.stringify(bodyObj);
  const signature = hmacSign(body, webhook.secret);
  const deliveryId = randomUUID();

  try {
    const res = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-prism-signature': signature,
        'x-prism-event': event,
        'x-prism-delivery': deliveryId,
      },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const responseBody = (await res.text()).slice(0, 500);
    await payload.create({
      collection: 'webhook-deliveries',
      data: {
        webhook: webhook.id,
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
      id: webhook.id,
      data: { lastDeliveredAt: new Date().toISOString(), lastStatus: String(res.status) },
      overrideAccess: true,
    });
  } catch (err) {
    await payload.create({
      collection: 'webhook-deliveries',
      data: {
        webhook: webhook.id,
        event,
        payloadJson: bodyObj,
        status: 'failed',
        error: String(err),
        deliveredAt: new Date().toISOString(),
      },
      overrideAccess: true,
    });
    await payload.update({
      collection: 'webhooks',
      id: webhook.id,
      data: { lastDeliveredAt: new Date().toISOString(), lastStatus: 'error' },
      overrideAccess: true,
    });
  }
}
```

## Dashboard wiring

### `apps/cms/src/app/(frontend)/dashboard/settings/actions.ts` (new)

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { getPayload } from 'payload';
import config from '@payload-config';
import { requireOperator } from '../_lib/requireOperator';

export async function createWebhookAction(data: {
  url: string;
  events: string[];
  description?: string;
}): Promise<void> {
  const { tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.create({
    collection: 'webhooks',
    data: {
      tenant: tenant.id,
      url: data.url,
      events: data.events,
      description: data.description ?? null,
      enabled: true,
    },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/settings');
}

export async function toggleWebhookAction(id: number, enabled: boolean): Promise<void> {
  await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'webhooks',
    id,
    data: { enabled },
    overrideAccess: true,
  });
  revalidatePath('/dashboard/settings');
}

export async function deleteWebhookAction(id: number): Promise<void> {
  await requireOperator();
  const payload = await getPayload({ config });
  await payload.delete({ collection: 'webhooks', id, overrideAccess: true });
  revalidatePath('/dashboard/settings');
}
```

### `WebhookForm.tsx` (rewired)

Props change from local-state to server-driven:

```ts
type WebhookDoc = {
  id: number;
  url: string;
  events: string[];
  enabled: boolean;
  description?: string;
  lastDeliveredAt?: string;
  lastStatus?: string;
};

export function WebhookForm({ initialWebhooks }: { initialWebhooks: WebhookDoc[] });
```

Behavior:
- List existing webhooks from `initialWebhooks` (no local clone)
- Each row: enabled toggle (calls `toggleWebhookAction`), URL, events, description, status pill (`lastStatus`), ✕ remove (calls `deleteWebhookAction`)
- Add form: URL + events multi-checkbox + description → `createWebhookAction`
- All mutations wrapped in `useTransition`
- Empty state preserved (no webhooks → "+ Add webhook" CTA)

### `settings/page.tsx` (modified webhooks section)

```ts
async function getWebhooks(tenantId: number) {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'webhooks',
    where: { tenant: { equals: tenantId } },
    sort: '-createdAt',
    overrideAccess: true,
  });
  return result.docs as WebhookDoc[];
}
```

The webhooks section content becomes:
```tsx
<WebhookForm initialWebhooks={webhooks} />
<DeliveryLog tenantId={tenant.id} />
```

### `DeliveryLog.tsx` (new)

Collapsible "Recent deliveries" panel below the webhook list:
- Fetches latest 20 from `webhook-deliveries` joined with webhook url
- Each row: status pill (delivered/failed), event, target URL (truncated), response code, timestamp
- Collapsed by default; click to expand
- Server component (fetches in RSC)

## Files touched

**New (5):**
- `packages/collections/src/webhooks.ts`
- `packages/collections/src/webhook-deliveries.ts`
- `apps/cms/src/app/(frontend)/dashboard/settings/actions.ts`
- `apps/cms/src/app/(frontend)/dashboard/settings/DeliveryLog.tsx`
- (test files for hooks + dispatcher fan-out logic)

**Modified (4):**
- `packages/collections/src/index.ts` — export new collections
- `packages/collections/src/hooks/webhook-dispatcher.ts` — fan-out logic
- `apps/cms/src/app/(frontend)/dashboard/settings/WebhookForm.tsx` — server-action wiring
- `apps/cms/src/app/(frontend)/dashboard/settings/page.tsx` — fetch + pass to form, add delivery log

## Testing

**Unit:**
- `hmacSign(body, secret)` is deterministic for fixed input
- `webhooks` collection `beforeChange` generates a 64-char hex secret on create
- Dispatcher with 0 matching webhooks → no fetches, no records
- Dispatcher with 2 webhooks, one disabled → 1 fetch, 1 delivery record
- Dispatcher with event filter mismatch → no fetch
- `createWebhookAction` enforces operator role (rejects when `requireOperator` redirects)

**Integration:**
- Publish a post → `webhook-deliveries` has N records (one per enabled webhook)
- Mock target returns 500 → record has `status: 'failed'`, `responseCode: 500`
- Network timeout → record has `status: 'failed'`, `error: '...AbortError...'`
- Toggle webhook off → next publish doesn't deliver to that endpoint
- Delete webhook → next publish skips it; old delivery records remain

## Dependencies on other specs

- **Design 1 (Auth Guard)**: server actions call `requireOperator()` to gate writes. If Design 1 isn't deployed, fall back to checking `payload.auth()` inline.

## Open questions

None.
