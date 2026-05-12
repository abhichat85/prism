# Webhook Persistence + Delivery Log Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace single-URL `tenants.webhookUrl` with a per-tenant `webhooks` collection (many endpoints, event filtering, per-webhook HMAC secrets), plus a `webhook-deliveries` log. Dispatcher fans out instead of firing a single URL. Dashboard form persists via server actions.

**Architecture:** Two new Payload collections (`webhooks`, `webhook-deliveries`). Existing `webhook-dispatcher.ts` `afterChange` hook queries `webhooks`, signs each payload with its own secret, fires in parallel via `Promise.allSettled`, writes one delivery record per attempt. Dashboard `WebhookForm` becomes a server-action client component reading from RSC parent.

**Tech Stack:** Payload CMS v3, Next.js 15 server actions, Node `crypto.randomBytes` + HMAC-SHA256.

**Spec:** `docs/superpowers/specs/2026-05-12-webhook-persistence-design.md`

---

## File Structure

| Path | Responsibility |
|---|---|
| `packages/collections/src/webhooks.ts` (new) | `webhooks` collection: tenant FK, url, events[], enabled, description, secret, lastDeliveredAt, lastStatus |
| `packages/collections/src/webhook-deliveries.ts` (new) | `webhook-deliveries` collection: immutable per-attempt log |
| `packages/collections/src/index.ts` (modify) | export new collections |
| `packages/collections/src/hooks/webhook-dispatcher.ts` (modify) | fan out instead of single fetch |
| `apps/cms/src/app/(frontend)/dashboard/settings/actions.ts` (new) | `createWebhookAction`, `toggleWebhookAction`, `deleteWebhookAction` |
| `apps/cms/src/app/(frontend)/dashboard/settings/WebhookForm.tsx` (modify) | server-action wiring, props-driven list |
| `apps/cms/src/app/(frontend)/dashboard/settings/DeliveryLog.tsx` (new) | RSC delivery log section |
| `apps/cms/src/app/(frontend)/dashboard/settings/page.tsx` (modify) | fetch webhooks + pass to form, render DeliveryLog |

---

### Task 1: `webhooks` collection

**Files:**
- Create: `packages/collections/src/webhooks.ts`

- [ ] **Step 1: Write the collection config**

```ts
import crypto from 'node:crypto';
import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

export const Webhooks: CollectionConfig = {
  slug: 'webhooks',
  admin: {
    useAsTitle: 'url',
    defaultColumns: ['url', 'events', 'enabled', 'lastStatus', 'lastDeliveredAt'],
    group: 'Distribution',
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create' && !data.secret) {
          data.secret = crypto.randomBytes(32).toString('hex');
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'url',
      type: 'text',
      required: true,
      validate: (val: unknown) => {
        if (typeof val !== 'string' || !val.trim()) return 'URL is required';
        try {
          const u = new URL(val);
          if (!['http:', 'https:'].includes(u.protocol)) return 'URL must be http(s)';
          return true;
        } catch {
          return 'Invalid URL';
        }
      },
    },
    {
      name: 'events',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        { label: 'Content published', value: 'content.published' },
        { label: 'Content updated', value: 'content.updated' },
        { label: 'Content deleted', value: 'content.deleted' },
      ],
      defaultValue: ['content.published'],
    },
    { name: 'enabled', type: 'checkbox', defaultValue: true },
    { name: 'description', type: 'text' },
    {
      name: 'secret',
      type: 'text',
      admin: { readOnly: true, description: 'Auto-generated HMAC secret. Used to sign payload via x-prism-signature header.' },
    },
    { name: 'lastDeliveredAt', type: 'date', admin: { readOnly: true } },
    { name: 'lastStatus', type: 'text', admin: { readOnly: true } },
  ],
};
```

- [ ] **Step 2: Confirm the `access/tenant-scoped` module exists**

Run: `ls /Users/abhishek/prism/packages/collections/src/access/`
Expected: a `tenant-scoped.ts` (or similar) file exporting `tenantScopedRead` + `tenantScopedWrite`. If named differently, adjust the import. If they don't exist, fall back to:

```ts
access: {
  read: ({ req }) => Boolean(req.user) || true,  // public read
  create: ({ req }) => Boolean(req.user),
  update: ({ req }) => Boolean(req.user),
  delete: ({ req }) => Boolean(req.user),
}
```

(The dashboard server actions use `overrideAccess: true` anyway, so this only governs the admin UI.)

- [ ] **Step 3: Commit**

```bash
git add packages/collections/src/webhooks.ts
git commit -m "feat(collections): add webhooks collection with HMAC secret hook"
```

---

### Task 2: `webhook-deliveries` collection

**Files:**
- Create: `packages/collections/src/webhook-deliveries.ts`

- [ ] **Step 1: Write the collection config**

```ts
import type { CollectionConfig } from 'payload';

export const WebhookDeliveries: CollectionConfig = {
  slug: 'webhook-deliveries',
  admin: {
    useAsTitle: 'event',
    defaultColumns: ['event', 'status', 'responseCode', 'deliveredAt'],
    group: 'Distribution',
  },
  access: {
    read: ({ req }) => req.user?.role === 'admin',
    create: () => false,   // only via overrideAccess
    update: () => false,   // immutable
    delete: () => false,   // immutable
  },
  fields: [
    {
      name: 'webhook',
      type: 'relationship',
      relationTo: 'webhooks',
      required: true,
      index: true,
    },
    { name: 'event', type: 'text', required: true },
    { name: 'payloadJson', type: 'json' },
    {
      name: 'status',
      type: 'select',
      required: true,
      options: [
        { label: 'Delivered', value: 'delivered' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    { name: 'responseCode', type: 'number' },
    { name: 'responseBody', type: 'textarea' },
    { name: 'error', type: 'text' },
    { name: 'deliveredAt', type: 'date', required: true, index: true },
  ],
};
```

- [ ] **Step 2: Commit**

```bash
git add packages/collections/src/webhook-deliveries.ts
git commit -m "feat(collections): add immutable webhook-deliveries log collection"
```

---

### Task 3: Register collections

**Files:**
- Modify: `packages/collections/src/index.ts`

- [ ] **Step 1: Read the current index**

Run: `cat /Users/abhishek/prism/packages/collections/src/index.ts`
Look for the existing exports — add the new ones alongside.

- [ ] **Step 2: Add exports**

Append:

```ts
export { Webhooks } from './webhooks';
export { WebhookDeliveries } from './webhook-deliveries';
```

If there's a `collections` array consumed by `payload.config.ts`, add `Webhooks` and `WebhookDeliveries` to it.

- [ ] **Step 3: Verify config picks them up**

Run: `grep -n 'Webhooks\|WebhookDeliveries' apps/cms/src/payload.config.ts`
Expected: both names appear in the collections array. If not, add them.

- [ ] **Step 4: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 5: Commit**

```bash
git add packages/collections/src/index.ts apps/cms/src/payload.config.ts
git commit -m "feat(collections): register webhooks + webhook-deliveries in payload config"
```

---

### Task 4: Rewrite dispatcher to fan out

**Files:**
- Modify: `packages/collections/src/hooks/webhook-dispatcher.ts`

- [ ] **Step 1: Read the current dispatcher**

Note: the existing code reads `tenant.webhookUrl` and fires ONE fetch. Replace with fan-out.

- [ ] **Step 2: Rewrite**

```ts
import crypto, { randomUUID } from 'node:crypto';
import type { CollectionAfterChangeHook, Payload } from 'payload';

const TIMEOUT_MS = 10_000;

type WebhookDoc = {
  id: number;
  url: string;
  secret: string;
};

export const webhookDispatcher: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  collection,
  operation,
  req,
}) => {
  if (operation !== 'update') return doc;

  const wasPublished = previousDoc?._status === 'published';
  const isPublished = doc._status === 'published';
  if (wasPublished || !isPublished) return doc;

  const event = 'content.published';
  const tenantId = typeof doc.tenant === 'object' ? doc.tenant?.id : doc.tenant;
  if (!tenantId) return doc;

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
      overrideAccess: true,
    });
    webhooks = result.docs as WebhookDoc[];
  } catch (err) {
    req.payload.logger?.error?.(`webhook dispatcher: find failed: ${err}`);
    return doc;
  }

  if (webhooks.length === 0) return doc;

  await Promise.allSettled(
    webhooks.map((wh) =>
      deliverAndLog(req.payload, wh, event, doc, collection.slug),
    ),
  );

  return doc;
};

function hmacSign(body: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}

async function deliverAndLog(
  payload: Payload,
  webhook: WebhookDoc,
  event: string,
  doc: Record<string, unknown>,
  collectionSlug: string,
): Promise<void> {
  const bodyObj = {
    event,
    collection: collectionSlug,
    doc: { id: doc.id, slug: (doc as { slug?: string }).slug, title: (doc as { title?: string }).title },
    publishedAt: (doc as { publishedAt?: string }).publishedAt ?? new Date().toISOString(),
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
      data: {
        lastDeliveredAt: new Date().toISOString(),
        lastStatus: String(res.status),
      },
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
        error: err instanceof Error ? err.message : String(err),
        deliveredAt: new Date().toISOString(),
      },
      overrideAccess: true,
    });
    await payload.update({
      collection: 'webhooks',
      id: webhook.id,
      data: {
        lastDeliveredAt: new Date().toISOString(),
        lastStatus: 'error',
      },
      overrideAccess: true,
    });
  }
}
```

Note: If the existing dispatcher also enqueues `embed-document` jobs (as the explore agent reported), keep that logic intact above or below the fan-out section.

- [ ] **Step 3: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add packages/collections/src/hooks/webhook-dispatcher.ts
git commit -m "feat(webhooks): fan-out dispatcher with per-webhook HMAC + delivery log"
```

---

### Task 5: Server actions

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/settings/actions.ts`

- [ ] **Step 1: Write the actions**

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { getPayload } from 'payload';
import config from '@payload-config';
import { requireOperator } from '../_lib/requireOperator';

const VALID_EVENTS = ['content.published', 'content.updated', 'content.deleted'] as const;

export async function createWebhookAction(data: {
  url: string;
  events: string[];
  description?: string;
}): Promise<void> {
  const { tenant } = await requireOperator();
  const cleanEvents = data.events.filter((e) =>
    (VALID_EVENTS as readonly string[]).includes(e),
  );
  if (cleanEvents.length === 0) {
    throw new Error('At least one event must be selected.');
  }
  if (!data.url || !data.url.trim()) {
    throw new Error('URL is required.');
  }
  const payload = await getPayload({ config });
  await payload.create({
    collection: 'webhooks',
    data: {
      tenant: tenant.id,
      url: data.url.trim(),
      events: cleanEvents,
      description: data.description?.trim() || null,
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

- [ ] **Step 2: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/settings/actions.ts
git commit -m "feat(settings): webhook server actions (create, toggle, delete)"
```

---

### Task 6: Rewire `WebhookForm`

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/settings/WebhookForm.tsx`

- [ ] **Step 1: Rewrite as server-action-driven**

```tsx
'use client';

import { useState, useTransition } from 'react';
import {
  createWebhookAction,
  toggleWebhookAction,
  deleteWebhookAction,
} from './actions';

type WebhookDoc = {
  id: number;
  url: string;
  events: string[];
  enabled: boolean;
  description?: string | null;
  lastDeliveredAt?: string | null;
  lastStatus?: string | null;
};

const EVENT_OPTIONS = [
  { value: 'content.published', label: 'publish' },
  { value: 'content.updated', label: 'update' },
  { value: 'content.deleted', label: 'delete' },
];

export function WebhookForm({ initialWebhooks }: { initialWebhooks: WebhookDoc[] }) {
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm] = useState(false);
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>(['content.published']);
  const [description, setDescription] = useState('');

  const reset = () => {
    setUrl('');
    setEvents(['content.published']);
    setDescription('');
    setShowForm(false);
  };

  const submit = () => {
    if (!url.trim() || events.length === 0) return;
    startTransition(async () => {
      await createWebhookAction({ url: url.trim(), events, description: description.trim() || undefined });
      reset();
    });
  };

  const toggle = (id: number, enabled: boolean) => {
    startTransition(() => toggleWebhookAction(id, enabled));
  };

  const remove = (id: number) => {
    startTransition(() => deleteWebhookAction(id));
  };

  const toggleEvent = (evt: string) => {
    setEvents((prev) =>
      prev.includes(evt) ? prev.filter((e) => e !== evt) : [...prev, evt],
    );
  };

  if (initialWebhooks.length === 0 && !showForm) {
    return (
      <div className="empty-state" style={{ padding: '32px 20px' }}>
        <h3>No webhooks configured</h3>
        <p>Webhooks fire when content is published, updated, or deleted. Add one to connect to Zapier, Make, or a custom endpoint.</p>
        <button type="button" className="btn btn--primary" onClick={() => setShowForm(true)}>+ Add webhook</button>
      </div>
    );
  }

  return (
    <div>
      {initialWebhooks.map((wh) => (
        <div key={wh.id} className="dash-integration-row">
          <input
            type="checkbox"
            checked={wh.enabled}
            onChange={(e) => toggle(wh.id, e.target.checked)}
            disabled={isPending}
            aria-label="Enabled"
          />
          <span className="dash-integration-row__icon" aria-hidden>🔗</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {wh.url}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-4)', marginTop: 2 }}>
              {wh.events.map((e) => e.replace('content.', '')).join(', ')}
              {wh.description ? ` · ${wh.description}` : ''}
            </div>
          </div>
          {wh.lastStatus && (
            <span className={`pill pill--${wh.lastStatus.startsWith('2') ? 'approved' : 'failed'}`} style={{ fontSize: 10 }}>
              {wh.lastStatus}
            </span>
          )}
          <button
            type="button"
            onClick={() => remove(wh.id)}
            disabled={isPending}
            style={{ background: 'none', border: 'none', color: 'var(--text-4)', cursor: 'pointer', fontSize: 12 }}
            aria-label={`Delete ${wh.url}`}
          >
            ✕
          </button>
        </div>
      ))}

      {showForm ? (
        <div style={{ marginTop: 14, padding: 16, background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)' }}>
          <label className="dash-modal__label" style={{ marginBottom: 10 }}>
            Endpoint URL
            <input
              className="dash-modal__input"
              placeholder="https://hooks.example.com/prism"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </label>
          <label className="dash-modal__label" style={{ marginBottom: 10 }}>
            Description (optional)
            <input
              className="dash-modal__input"
              placeholder="Internal name"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <div style={{ marginBottom: 12 }}>
            <span className="dash-modal__label" style={{ marginBottom: 6, display: 'block' }}>Events</span>
            <div style={{ display: 'flex', gap: 8 }}>
              {EVENT_OPTIONS.map((opt) => (
                <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-2)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={events.includes(opt.value)}
                    onChange={() => toggleEvent(opt.value)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={isPending}>Cancel</button>
            <button type="button" className="btn btn--primary btn--sm" onClick={submit} disabled={isPending || !url.trim() || events.length === 0}>
              {isPending ? 'Adding…' : 'Add'}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn--ghost" style={{ marginTop: 12 }} onClick={() => setShowForm(true)}>+ Add another</button>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit (after Task 7 to keep tree green)** — deferred.

---

### Task 7: DeliveryLog component

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/settings/DeliveryLog.tsx`

- [ ] **Step 1: Write the component**

```tsx
import { getPayload } from 'payload';
import config from '@payload-config';

type DeliveryRow = {
  id: number;
  event?: string;
  status?: string;
  responseCode?: number | null;
  error?: string | null;
  deliveredAt?: string;
  webhook?: { url?: string } | number | null;
};

async function getDeliveries(tenantId: number): Promise<DeliveryRow[]> {
  try {
    const payload = await getPayload({ config });
    const webhookList = await payload.find({
      collection: 'webhooks',
      where: { tenant: { equals: tenantId } },
      limit: 100,
      overrideAccess: true,
    });
    const ids = webhookList.docs.map((w) => w.id);
    if (ids.length === 0) return [];
    const result = await payload.find({
      collection: 'webhook-deliveries',
      where: { webhook: { in: ids } },
      sort: '-deliveredAt',
      limit: 20,
      depth: 1,
      overrideAccess: true,
    });
    return result.docs as DeliveryRow[];
  } catch {
    return [];
  }
}

export async function DeliveryLog({ tenantId }: { tenantId: number }) {
  const deliveries = await getDeliveries(tenantId);

  if (deliveries.length === 0) {
    return (
      <details style={{ marginTop: 24 }}>
        <summary className="card-section-label" style={{ cursor: 'pointer' }}>Recent deliveries</summary>
        <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 10 }}>
          No deliveries yet. Once content is published, attempts will be logged here.
        </p>
      </details>
    );
  }

  return (
    <details style={{ marginTop: 24 }} open>
      <summary className="card-section-label" style={{ cursor: 'pointer', userSelect: 'none' }}>
        Recent deliveries ({deliveries.length})
      </summary>
      <div className="dash-integration-list" style={{ marginTop: 10 }}>
        {deliveries.map((d) => {
          const url = typeof d.webhook === 'object' && d.webhook ? d.webhook.url ?? '—' : '—';
          const ok = d.status === 'delivered';
          return (
            <div key={d.id} className="dash-integration-row">
              <span className={`pill pill--${ok ? 'approved' : 'failed'}`} style={{ fontSize: 10 }}>
                {d.status}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>{d.event}</span>
              <span style={{ flex: 1, minWidth: 0, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {url}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {d.responseCode ?? d.error?.slice(0, 20) ?? '—'}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-4)' }}>
                {d.deliveredAt ? new Date(d.deliveredAt).toLocaleString() : '—'}
              </span>
            </div>
          );
        })}
      </div>
    </details>
  );
}
```

- [ ] **Step 2: Commit (after Task 8 for tree green)** — deferred.

---

### Task 8: Wire `settings/page.tsx`

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/settings/page.tsx`

- [ ] **Step 1: Refactor settings page**

Replace the static webhooks section. The page needs to fetch webhooks + tenant id, then pass to the form. Add the delivery log.

```tsx
import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { requireOperator } from '../_lib/requireOperator';
import { WebhookForm } from './WebhookForm';
import { DeliveryLog } from './DeliveryLog';

export const metadata = { title: 'Settings · PRISM' };

type WebhookDoc = {
  id: number;
  url: string;
  events: string[];
  enabled: boolean;
  description?: string | null;
  lastDeliveredAt?: string | null;
  lastStatus?: string | null;
};

async function getWebhooks(tenantId: number): Promise<WebhookDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'webhooks',
      where: { tenant: { equals: tenantId } },
      sort: '-createdAt',
      limit: 50,
      overrideAccess: true,
    });
    return result.docs as WebhookDoc[];
  } catch {
    return [];
  }
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams?: { section?: string };
}) {
  const { tenant } = await requireOperator();
  const activeId = searchParams?.section ?? 'general';

  // ... keep existing static `sections` array (general, members, billing, etc.)
  // For the webhooks section, replace `content` with a fetched component.

  const webhooks = activeId === 'webhooks' ? await getWebhooks(tenant.id) : [];

  // ... rest of page render: left nav + right panel
  // The "webhooks" section's content becomes:
  //   <WebhookForm initialWebhooks={webhooks} />
  //   <DeliveryLog tenantId={tenant.id} />
}
```

Implementation note: keep the existing `sections` array, but replace the webhooks section's `content` with a server-rendered subtree that includes `<WebhookForm initialWebhooks={webhooks} />` and `<DeliveryLog tenantId={tenant.id} />`. If structuring as a flat array, the cleanest path is:

```tsx
const sections = [
  // ... general, members, billing, integrations, api-keys (unchanged)
  {
    id: 'webhooks',
    label: 'Webhooks',
    description: 'Push content events to external endpoints on publish, update, delete.',
    content: (
      <>
        <WebhookForm initialWebhooks={webhooks} />
        <DeliveryLog tenantId={tenant.id} />
      </>
    ),
  },
  // ... domains, audit-log (unchanged)
];
```

- [ ] **Step 2: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit Tasks 6, 7, 8 together**

```bash
git add \
  apps/cms/src/app/\(frontend\)/dashboard/settings/WebhookForm.tsx \
  apps/cms/src/app/\(frontend\)/dashboard/settings/DeliveryLog.tsx \
  apps/cms/src/app/\(frontend\)/dashboard/settings/page.tsx
git commit -m "feat(settings): server-action-backed webhook form + delivery log"
```

---

### Task 9: Final verification

- [ ] **Step 1: Full TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 2: Push**

```bash
git push origin main
```

---

## Self-Review Summary

- ✅ Spec section "New collections — webhooks" → Task 1
- ✅ Spec section "New collections — webhook-deliveries" → Task 2
- ✅ Spec section "Modified dispatcher" → Task 4
- ✅ Spec section "Dashboard wiring — actions" → Task 5
- ✅ Spec section "Dashboard wiring — WebhookForm" → Task 6
- ✅ Spec section "Dashboard wiring — settings page + DeliveryLog" → Tasks 7, 8
- ✅ Type consistency: `WebhookDoc` shape matches across `WebhookForm.tsx`, `settings/page.tsx`, and collection fields
- ✅ Event names consistent: `content.published`, `content.updated`, `content.deleted` everywhere
- ✅ `requireOperator()` dependency on Design 1 is explicit in Task 5
