# Phase 2: Content Collections + Publishing Pipeline

**Date:** 2026-05-04
**Status:** Approved
**Depends on:** Phase 1 (Foundation) — complete

## Overview

Phase 2 adds 6 content collection types to PRISM with a 3-state publishing pipeline, webhook-based ISR revalidation, and shared infrastructure for field reuse. All collections are tenant-scoped, versioned, and follow the established Phase 1 patterns.

## Goals

1. Ship 6 publishable content collections: Posts, Newsletters, Case Studies, Docs, Snippets, Pages
2. Implement a `draft → review → published` editorial pipeline with role-gated transitions
3. Fire signed webhooks to consumer sites on publish for ISR cache invalidation
4. Extend the SDK (`@prism/core`, `@prism/types`, `@prism/test`) with all new collection accessors
5. Keep the codebase DRY via shared field factories and a unified content collection builder

## Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│  Phase 2 additions (all tenant-scoped, versioned with drafts)      │
│                                                                    │
│  Posts · Newsletters · CaseStudies · Docs · Snippets · Pages      │
│              │                                                     │
│              ▼                                                     │
│  Publishing pipeline:  draft → review → published                  │
│              │                                                     │
│              ▼ (afterChange hook on _status=published)             │
│  Webhook dispatcher → tenant.webhookUrl (HMAC-signed)              │
└────────────────────────────────────────────────────────────────────┘
```

## Design Decisions

### Publishing: Payload drafts + custom reviewStatus

Payload v3's `versions: { drafts: true }` gives us built-in `_status: 'draft' | 'published'` with version history. We add a custom `reviewStatus` field as the editorial gate:

- `reviewStatus: 'draft' | 'in_review' | 'approved'`
- `_status` only transitions to `published` when `reviewStatus === 'approved'` (enforced via beforeChange hook)
- Tenants with `autoPublishPolicy: 'auto_publish'` skip the review gate entirely

This gives us free version history + admin-side draft previews while maintaining the 3-state editorial flow.

### Rich text: Lexical with enhanced blocks

All body fields use Payload's Lexical editor with:
- Standard: headings, paragraphs, lists, blockquotes, inline code, links, images, horizontal rules
- Enhanced: code blocks (with language selector), callout/admonition blocks (info, warning, tip, danger), embedded media (from Media collection), tables

Configured once in a shared `richTextBodyEditor()` factory, used across all collections.

### Webhook: Fire-and-forget on publish

Phase 2 webhooks are fire-and-forget (no retry queue). The `afterChange` hook detects `_status` transitions to `published`, looks up the tenant's `webhookUrl`, and POSTs a signed payload. Phase 3 will add a delivery queue with retries.

## Collection Schemas

### Posts

The flagship content type for blog articles.

| Field | Type | Notes |
|-------|------|-------|
| `title` | text | Required |
| `slug` | text | Required, unique, indexed |
| `body` | richText (lexical) | Enhanced block set |
| `excerpt` | textarea | Auto-generated from body first 160 chars if empty (beforeChange hook) |
| `author` | relationship → authors | Required |
| `tags` | relationship → tags | hasMany |
| `featuredImage` | upload → media | Optional |
| `seoTitle` | text | Falls back to `title` if empty |
| `seoDescription` | textarea | Falls back to `excerpt` if empty |
| `canonicalUrl` | text | Optional external canonical |
| `ogImage` | upload → media | Falls back to `featuredImage` |
| `reviewStatus` | select | `draft` \| `in_review` \| `approved` |
| `publishedAt` | date | Auto-set on first publish |
| `readingTime` | number | Auto-calculated (words / 238, rounded up) |

**Config:**
- `versions: { drafts: true, maxPerDoc: 25 }`
- `access: { read: tenantScopedRead, create/update/delete: tenantScopedWrite }`
- Tenant-scoped via multi-tenant plugin
- `admin.useAsTitle: 'title'`
- `admin.defaultColumns: ['title', 'author', 'reviewStatus', '_status', 'publishedAt']`

### Newsletters

Email newsletter content, authored in CMS, sent via external provider (Phase 4).

| Field | Type | Notes |
|-------|------|-------|
| `subject` | text | Required |
| `slug` | text | Required, unique, indexed |
| `preheader` | text | Email preview text (max 150 chars) |
| `body` | richText (lexical) | Enhanced block set |
| `author` | relationship → authors | Optional |
| `tags` | relationship → tags | hasMany |
| `sentAt` | date | Set when email is dispatched (Phase 4) |
| `recipientCount` | number | Set by email provider callback (Phase 4) |
| `reviewStatus` | select | `draft` \| `in_review` \| `approved` |
| `publishedAt` | date | Auto-set on publish |

**Config:** Same versioning, access, tenant scoping as Posts.

### Case Studies

Client success stories with structured metrics.

| Field | Type | Notes |
|-------|------|-------|
| `title` | text | Required |
| `slug` | text | Required, unique, indexed |
| `body` | richText (lexical) | Enhanced block set |
| `client` | text | Client/company name |
| `industry` | text | Client's industry |
| `outcome` | textarea | One-line result summary |
| `metrics` | array | `{ label: text, value: text, unit: text }` |
| `testimonial` | group | `{ quote: textarea, author: text, role: text, avatar: upload → media }` |
| `relatedPosts` | relationship → posts | hasMany |
| `featuredImage` | upload → media | Optional |
| `seoTitle` | text | SEO fields |
| `seoDescription` | textarea | |
| `canonicalUrl` | text | |
| `ogImage` | upload → media | |
| `reviewStatus` | select | `draft` \| `in_review` \| `approved` |
| `publishedAt` | date | Auto-set on publish |

**Config:** Same versioning, access, tenant scoping as Posts.

### Docs

Technical documentation with section ordering.

| Field | Type | Notes |
|-------|------|-------|
| `title` | text | Required |
| `slug` | text | Required, unique, indexed |
| `body` | richText (lexical) | Enhanced block set |
| `section` | text | Grouping label (e.g. "Getting Started", "API Reference") |
| `order` | number | Sort position within section (default: 0) |
| `versionTag` | text | Documentation version (e.g. "v2.1") |
| `publishedAt` | date | Auto-set on publish |

**Config:**
- `versions: { drafts: true, maxPerDoc: 25 }`
- No `reviewStatus` — docs publish directly via Payload's draft toggle (simpler workflow for reference content)
- Same access, tenant scoping
- `admin.defaultColumns: ['title', 'section', 'order', 'versionTag', '_status']`

### Snippets

Reusable code blocks for embedding in posts or standalone reference.

| Field | Type | Notes |
|-------|------|-------|
| `title` | text | Required |
| `slug` | text | Required, unique, indexed |
| `language` | select | typescript, javascript, python, bash, json, yaml, go, rust, other |
| `code` | code | The snippet content (monospace editor in admin) |
| `description` | textarea | What this snippet does |
| `tags` | relationship → tags | hasMany |
| `reviewStatus` | select | `draft` \| `in_review` \| `approved` |
| `publishedAt` | date | Auto-set on publish |

**Config:** Same versioning, access, tenant scoping as Posts.

### Pages

Freeform pages built from layout blocks.

| Field | Type | Notes |
|-------|------|-------|
| `title` | text | Required |
| `slug` | text | Required, unique, indexed. Path-style (e.g. "about", "pricing/enterprise") |
| `layout` | blocks | Hero, Content, CTA, Features, FAQ (see below) |
| `seoTitle` | text | SEO fields |
| `seoDescription` | textarea | |
| `canonicalUrl` | text | |
| `ogImage` | upload → media | |
| `reviewStatus` | select | `draft` \| `in_review` \| `approved` |
| `publishedAt` | date | Auto-set on publish |

**Config:** Same versioning, access, tenant scoping as Posts.

#### Page layout blocks

| Block | Slug | Fields |
|-------|------|--------|
| **Hero** | `hero` | `heading` (text), `subheading` (textarea), `backgroundImage` (upload → media), `ctaLabel` (text), `ctaLink` (text) |
| **Content** | `content` | `body` (richText/lexical — full enhanced block set) |
| **CTA** | `cta` | `heading` (text), `description` (textarea), `buttonLabel` (text), `buttonLink` (text), `variant` (select: primary/secondary) |
| **Features** | `features` | `heading` (text), `items` (array: `{ icon: text, title: text, description: textarea }`) |
| **FAQ** | `faq` | `heading` (text), `items` (array: `{ question: text, answer: richText }`) |

## Publishing Pipeline

### State machine

```
               Author creates
                    │
                    ▼
    ┌─────────────────────────────┐
    │  _status: draft             │
    │  reviewStatus: draft        │
    └─────────────┬───────────────┘
                  │ Author submits for review
                  ▼
    ┌─────────────────────────────┐
    │  _status: draft             │
    │  reviewStatus: in_review    │
    └─────────────┬───────────────┘
                  │ Editor approves
                  ▼
    ┌─────────────────────────────┐
    │  _status: published         │
    │  reviewStatus: approved     │
    │  publishedAt: now()         │
    └─────────────────────────────┘
```

### Role-gated transitions

| Transition | Allowed roles |
|------------|--------------|
| `draft → in_review` | author, editor, admin |
| `in_review → approved` | editor, admin |
| `in_review → draft` | editor, admin (reject/send back) |
| Any → any | admin (override) |

### autoPublishPolicy shortcut

When `tenant.autoPublishPolicy === 'auto_publish'`:
- `beforeChange` hook sets `reviewStatus: 'approved'` and `_status: 'published'` immediately
- `publishedAt` set to `now()`
- Webhook fires normally
- This is the Phase 3 agent fast-path

### beforeChange hook logic (pseudocode)

```typescript
beforeChange: ({ data, originalDoc, req }) => {
  const tenant = await lookupTenant(data.tenant, req);

  // Auto-publish policy bypass
  if (tenant.autoPublishPolicy === 'auto_publish' && data._status === 'published') {
    data.reviewStatus = 'approved';
    if (!data.publishedAt) data.publishedAt = new Date().toISOString();
    return data;
  }

  // Gate: can't publish unless approved
  if (data._status === 'published' && data.reviewStatus !== 'approved') {
    data._status = 'draft'; // Reject the transition
  }

  // Auto-set publishedAt on first publish
  if (data._status === 'published' && !originalDoc?.publishedAt) {
    data.publishedAt = new Date().toISOString();
  }

  return data;
}
```

## Webhook Dispatcher

### Trigger

`afterChange` hook on all content collections. Fires when:
- `doc._status === 'published'` AND
- `previousDoc._status !== 'published'` (transition detection)

### Payload shape

```json
{
  "event": "content.published",
  "collection": "posts",
  "tenant": "einstein-labs",
  "doc": {
    "id": "abc123",
    "slug": "intro-to-transformers",
    "title": "Introduction to Transformers"
  },
  "publishedAt": "2026-05-04T12:00:00.000Z",
  "timestamp": "2026-05-04T12:00:01.000Z"
}
```

### Delivery

- **Method:** POST to `tenant.webhookUrl`
- **Headers:**
  - `Content-Type: application/json`
  - `x-prism-signature: sha256=<hmac_hex>` (HMAC-SHA256 of body using `tenant.webhookSecret`)
  - `x-prism-event: content.published`
  - `x-prism-delivery: <uuid>` (unique delivery ID for idempotency)
- **Timeout:** 10 seconds
- **Retry:** None in Phase 2 (fire-and-forget). Log failures to console.
- **Skip:** If `tenant.webhookUrl` is empty or undefined

### HMAC verification (consumer-side contract)

```typescript
import { createHmac } from 'crypto';

function verifyWebhook(body: string, signature: string, secret: string): boolean {
  const expected = `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
```

## Shared Infrastructure

### Field factories (`packages/collections/src/fields/`)

**`publishingFields(options?: { includeReviewStatus?: boolean })`**
Returns an array of fields:
- `reviewStatus` (select, default `'draft'`) — omitted if `includeReviewStatus: false`
- `publishedAt` (date, admin readOnly, indexed)

**`seoFields()`**
Returns an array of fields in a collapsible group:
- `seoTitle` (text, maxLength 70)
- `seoDescription` (textarea, maxLength 160)
- `canonicalUrl` (text)
- `ogImage` (upload → media)

**`slugField()`**
Returns the standard slug field config:
- type: text, required, unique, indexed
- Validation: lowercase, alphanumeric + hyphens only

### Content collection builder (`packages/collections/src/content-collection.ts`)

A factory function that wires standard config for all content collections:

```typescript
export function defineContentCollection(config: {
  slug: string;
  fields: Field[];
  admin?: Partial<CollectionConfig['admin']>;
  versions?: VersionsConfig;
  includeReviewStatus?: boolean; // default true
  includeSeoFields?: boolean;    // default false
}): CollectionConfig
```

What it provides:
- `versions: { drafts: true, maxPerDoc: 25 }` (overridable)
- `access: { read: tenantScopedRead, create/update/delete: tenantScopedWrite }`
- Injects `publishingFields()` at the end of the field array
- Injects `seoFields()` group if `includeSeoFields: true`
- Wires `beforeChange` hook for publish gating + publishedAt auto-set
- Wires `afterChange` hook for webhook dispatch
- Sets standard admin defaults

### Webhook utility (`packages/collections/src/hooks/webhook-dispatcher.ts`)

A reusable `afterChange` hook factory:

```typescript
export function createWebhookDispatcher(collectionSlug: string): CollectionAfterChangeHook
```

- Detects `_status` transition to `published`
- Looks up tenant document for `webhookUrl` + `webhookSecret`
- Constructs payload, computes HMAC signature
- POSTs with 10s timeout
- Logs errors (does not throw — webhook failure must not block saves)

### Lexical editor factory (`packages/collections/src/editor/rich-text-body.ts`)

```typescript
export function richTextBodyEditor(): ReturnType<typeof lexicalEditor>
```

Configures the Lexical editor with the enhanced block set:
- Block nodes: CodeBlock (with language select), Callout (variant: info/warning/tip/danger), EmbeddedMedia (relationship to Media collection), Table
- Standard features: headings (h2-h4), lists, blockquotes, links, inline code, horizontal rules, images

## SDK Updates

### `@prism/core`

Add resource accessors for all 6 collections:

```typescript
return {
  posts:       { list, bySlug, byId },  // → /api/posts
  newsletters: { list, bySlug, byId },  // → /api/newsletters
  caseStudies: { list, bySlug, byId },  // → /api/case-studies (note: slug differs from JS name)
  docs:        { list, bySlug, byId },  // → /api/docs
  snippets:    { list, bySlug, byId },  // → /api/snippets
  pages:       { list, bySlug, byId },  // → /api/pages
  tags:        { list },
  media:       { list },
  tenants:     { list },
  raw:         <T>(path, init?) => request<T>(path, init),
};
```

Replace `PostStub` with real types imported from `@prism/types`.

### `@prism/types`

Run the standard sync workflow after all collections are registered:
```bash
cd apps/cms && pnpm generate:types
cd ../../packages/types && pnpm sync && pnpm build
```

All 6 new collection types will flow through automatically.

### `@prism/test`

Add to `createMockPrismClient`:
- All 6 new resource accessors with the same `list`/`bySlug`/`byId` interface
- Default empty arrays for each collection

Add fixtures:
- `mockPost`, `mockNewsletter`, `mockCaseStudy`, `mockDoc`, `mockSnippet`, `mockPage`
- Each with realistic sample data and correct types

## Multi-Tenant Plugin Update

Add all 6 new collection slugs to the plugin's `collections` map in `payload.config.ts`:

```typescript
multiTenantPlugin({
  collections: {
    media: {},
    tags: {},
    posts: {},
    newsletters: {},
    'case-studies': {},
    docs: {},
    snippets: {},
    pages: {},
  },
  // ... rest unchanged
})
```

## Testing Strategy

### Unit tests (per collection)

- Field validation (required fields, slug format, max lengths)
- beforeChange hook: excerpt auto-generation, readingTime calculation, publish gating
- afterChange hook: webhook dispatch fires on status transition
- Access control: tenantScopedRead/Write behavior per role

### Integration tests

- Publishing pipeline: create draft → submit for review → approve → verify published + publishedAt set
- autoPublishPolicy bypass: create on auto-publish tenant → immediately published
- Webhook delivery: mock HTTP server receives correctly signed payload
- Tenant isolation: post created by tenant A not readable by tenant B's API key

### SDK tests

- Each new resource accessor returns correct types
- Mock client includes all new collections
- Fixtures type-check against generated types

## File structure (new/modified)

```
packages/collections/src/
├── fields/
│   ├── publishing.ts          # publishingFields() factory
│   ├── seo.ts                 # seoFields() factory
│   └── slug.ts                # slugField() factory
├── hooks/
│   ├── webhook-dispatcher.ts  # Reusable afterChange webhook hook
│   ├── publish-gate.ts        # beforeChange: gates _status transitions
│   └── auto-fields.ts         # beforeChange: excerpt, readingTime, publishedAt
├── editor/
│   └── rich-text-body.ts      # Lexical editor config with enhanced blocks
├── blocks/
│   ├── hero.ts                # Page layout: Hero block
│   ├── content-block.ts       # Page layout: Content block
│   ├── cta.ts                 # Page layout: CTA block
│   ├── features.ts            # Page layout: Features block
│   └── faq.ts                 # Page layout: FAQ block
├── content-collection.ts      # defineContentCollection() builder
├── posts.ts                   # Posts collection
├── newsletters.ts             # Newsletters collection
├── case-studies.ts            # Case Studies collection
├── docs-collection.ts         # Docs collection (avoids name collision with /docs dir)
├── snippets.ts                # Snippets collection
├── pages.ts                   # Pages collection
├── index.ts                   # Updated: exports all 10 collections
├── authors.ts                 # Unchanged
├── media.ts                   # Unchanged
├── tags.ts                    # Unchanged
└── tenants.ts                 # Unchanged

apps/cms/src/
├── payload.config.ts          # Updated: imports 6 new collections, adds to plugin

packages/core/src/
├── client.ts                  # Updated: 6 new resource accessors
├── types.ts                   # Updated: remove PostStub, import from @prism/types

packages/test/src/
├── mock-client.ts             # Updated: 6 new collection mocks
├── fixtures/
│   ├── posts.ts
│   ├── newsletters.ts
│   ├── case-studies.ts
│   ├── docs.ts
│   ├── snippets.ts
│   └── pages.ts
```

## Out of Scope (deferred)

- **Email sending** (Newsletters → Resend): Phase 4
- **Webhook retry queue**: Phase 3
- **Full-text search endpoint**: Payload's built-in `?search=` with pg_trgm is sufficient for Phase 2; dedicated search API deferred
- **CORS per-tenant enforcement**: Noted in config comment; deferred until consumer sites are live
- **Embedding generation** (pgvector): Phase 3 AI engine
- **Custom admin UI components**: Using Payload defaults for now
