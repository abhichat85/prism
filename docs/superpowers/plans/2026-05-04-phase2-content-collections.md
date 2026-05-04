# Phase 2: Content Collections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 6 content collections (Posts, Newsletters, Case Studies, Docs, Snippets, Pages) to PRISM with a 3-state publishing pipeline, webhook dispatch, and SDK extensions.

**Architecture:** Build shared infrastructure first (field factories, hooks, editor config, content collection builder), then define each collection using the builder, then wire into Payload config + SDK. All content collections are tenant-scoped and versioned with Payload's built-in drafts system.

**Tech Stack:** Payload CMS v3.84.1, TypeScript, Lexical rich text editor, Vitest, pnpm monorepo

**Spec:** `docs/superpowers/specs/2026-05-04-phase2-content-collections-design.md`

---

## File Structure

```
packages/collections/src/
├── fields/
│   ├── publishing.ts          # publishingFields() factory — reviewStatus + publishedAt
│   ├── seo.ts                 # seoFields() factory — seoTitle, seoDescription, canonicalUrl, ogImage
│   └── slug.ts                # slugField() factory — unique, indexed, validated slug
├── hooks/
│   ├── publish-gate.ts        # beforeChange: gates _status transitions based on reviewStatus
│   ├── auto-fields.ts         # beforeChange: auto-set excerpt, readingTime, publishedAt
│   └── webhook-dispatcher.ts  # afterChange: HMAC-signed webhook on publish transition
├── editor/
│   └── rich-text-body.ts      # Lexical editor config with enhanced blocks (code, callout, table)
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
├── docs-collection.ts         # Docs collection
├── snippets.ts                # Snippets collection
├── pages.ts                   # Pages collection
├── index.ts                   # Updated: exports all 10 collections
├── access/
│   └── tenant-scoped.ts       # Unchanged — reused by all new collections
├── authors.ts                 # Unchanged
├── media.ts                   # Unchanged
├── tags.ts                    # Unchanged
└── tenants.ts                 # Unchanged

apps/cms/src/
└── payload.config.ts          # Updated: imports 6 new collections, adds to multi-tenant plugin

packages/core/src/
├── client.ts                  # Updated: 6 new resource accessors
└── types.ts                   # Updated: remove PostStub, use real types

packages/test/src/
├── mock-client.ts             # Updated: 6 new collection mocks
└── fixtures.ts                # Updated: add mock data for all 6 new collections
```

---

## Task 1: Shared Field Factories

**Files:**
- Create: `packages/collections/src/fields/slug.ts`
- Create: `packages/collections/src/fields/publishing.ts`
- Create: `packages/collections/src/fields/seo.ts`
- Test: `packages/collections/src/fields/slug.test.ts`
- Test: `packages/collections/src/fields/publishing.test.ts`
- Test: `packages/collections/src/fields/seo.test.ts`

### Context

These factories return Payload `Field[]` arrays. Each collection will compose from them instead of duplicating field definitions. The existing collections (Tags, Media) define fields inline — these factories are new for Phase 2.

- [ ] **Step 1: Write the slug field factory test**

Create `packages/collections/src/fields/slug.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { slugField } from './slug';

describe('slugField', () => {
  const field = slugField();

  it('returns a text field named "slug"', () => {
    expect(field.name).toBe('slug');
    expect(field.type).toBe('text');
  });

  it('is required, unique, and indexed', () => {
    expect(field.required).toBe(true);
    expect(field.unique).toBe(true);
    expect(field.index).toBe(true);
  });

  it('has a validate function', () => {
    expect(field.validate).toBeTypeOf('function');
  });

  it('rejects slugs with uppercase or special chars', () => {
    const validate = field.validate as (val: string) => string | true;
    expect(validate('hello-world')).toBe(true);
    expect(validate('hello-world-123')).toBe(true);
    expect(typeof validate('Hello')).toBe('string'); // error message
    expect(typeof validate('hello world')).toBe('string');
    expect(typeof validate('hello_world')).toBe('string');
  });

  it('allows forward slashes when pathStyle is true', () => {
    const pathField = slugField({ pathStyle: true });
    const validate = pathField.validate as (val: string) => string | true;
    expect(validate('pricing/enterprise')).toBe(true);
    expect(validate('about')).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/fields/slug.test.ts`

Expected: FAIL — module `./slug` not found.

- [ ] **Step 3: Implement slugField**

Create `packages/collections/src/fields/slug.ts`:

```typescript
import type { TextField } from 'payload';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PATH_SLUG_REGEX = /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/;

export function slugField(options?: { pathStyle?: boolean }): TextField {
  const regex = options?.pathStyle ? PATH_SLUG_REGEX : SLUG_REGEX;
  const hint = options?.pathStyle
    ? 'Lowercase letters, numbers, hyphens, and forward slashes only (e.g. "pricing/enterprise")'
    : 'Lowercase letters, numbers, and hyphens only (e.g. "hello-world")';

  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: { description: hint },
    validate: (value: string) => {
      if (!value) return 'Slug is required';
      if (!regex.test(value)) return hint;
      return true;
    },
  };
}
```

- [ ] **Step 4: Run slug tests to verify they pass**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/fields/slug.test.ts`

Expected: All 5 tests PASS.

- [ ] **Step 5: Write the publishing fields factory test**

Create `packages/collections/src/fields/publishing.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { publishingFields } from './publishing';

describe('publishingFields', () => {
  it('returns reviewStatus and publishedAt by default', () => {
    const fields = publishingFields();
    const names = fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('reviewStatus');
    expect(names).toContain('publishedAt');
  });

  it('omits reviewStatus when includeReviewStatus is false', () => {
    const fields = publishingFields({ includeReviewStatus: false });
    const names = fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).not.toContain('reviewStatus');
    expect(names).toContain('publishedAt');
  });

  it('reviewStatus defaults to draft', () => {
    const fields = publishingFields();
    const reviewStatus = fields.find(
      (f) => 'name' in f && f.name === 'reviewStatus',
    );
    expect(reviewStatus).toBeDefined();
    if (reviewStatus && 'defaultValue' in reviewStatus) {
      expect(reviewStatus.defaultValue).toBe('draft');
    }
  });

  it('publishedAt is indexed', () => {
    const fields = publishingFields();
    const publishedAt = fields.find(
      (f) => 'name' in f && f.name === 'publishedAt',
    );
    expect(publishedAt).toBeDefined();
    if (publishedAt && 'index' in publishedAt) {
      expect(publishedAt.index).toBe(true);
    }
  });
});
```

- [ ] **Step 6: Implement publishingFields**

Create `packages/collections/src/fields/publishing.ts`:

```typescript
import type { Field } from 'payload';

export interface PublishingFieldsOptions {
  includeReviewStatus?: boolean;
}

export function publishingFields(
  options: PublishingFieldsOptions = {},
): Field[] {
  const { includeReviewStatus = true } = options;
  const fields: Field[] = [];

  if (includeReviewStatus) {
    fields.push({
      name: 'reviewStatus',
      type: 'select',
      defaultValue: 'draft',
      required: true,
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'In Review', value: 'in_review' },
        { label: 'Approved', value: 'approved' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Editorial review status. Must be "Approved" before publishing.',
      },
    });
  }

  fields.push({
    name: 'publishedAt',
    type: 'date',
    index: true,
    admin: {
      position: 'sidebar',
      readOnly: true,
      description: 'Auto-set when first published.',
      date: { pickerAppearance: 'dayAndTime' },
    },
  });

  return fields;
}
```

- [ ] **Step 7: Run publishing fields tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/fields/publishing.test.ts`

Expected: All 4 tests PASS.

- [ ] **Step 8: Write the SEO fields factory test**

Create `packages/collections/src/fields/seo.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { seoFields } from './seo';

describe('seoFields', () => {
  it('returns a single collapsible group named seo', () => {
    const fields = seoFields();
    expect(fields).toHaveLength(1);
    const group = fields[0];
    expect(group).toBeDefined();
    if (group && 'type' in group) {
      expect(group.type).toBe('collapsible');
    }
  });

  it('contains seoTitle, seoDescription, canonicalUrl, ogImage inside the group', () => {
    const fields = seoFields();
    const group = fields[0];
    if (group && 'fields' in group) {
      const names = group.fields.flatMap((f: { name?: string }) =>
        f.name ? [f.name] : [],
      );
      expect(names).toContain('seoTitle');
      expect(names).toContain('seoDescription');
      expect(names).toContain('canonicalUrl');
      expect(names).toContain('ogImage');
    }
  });

  it('seoTitle has maxLength 70', () => {
    const fields = seoFields();
    const group = fields[0];
    if (group && 'fields' in group) {
      const seoTitle = group.fields.find(
        (f: { name?: string }) => f.name === 'seoTitle',
      );
      expect(seoTitle).toBeDefined();
      if (seoTitle && 'maxLength' in seoTitle) {
        expect(seoTitle.maxLength).toBe(70);
      }
    }
  });

  it('seoDescription has maxLength 160', () => {
    const fields = seoFields();
    const group = fields[0];
    if (group && 'fields' in group) {
      const seoDescription = group.fields.find(
        (f: { name?: string }) => f.name === 'seoDescription',
      );
      expect(seoDescription).toBeDefined();
      if (seoDescription && 'maxLength' in seoDescription) {
        expect(seoDescription.maxLength).toBe(160);
      }
    }
  });
});
```

- [ ] **Step 9: Implement seoFields**

Create `packages/collections/src/fields/seo.ts`:

```typescript
import type { Field } from 'payload';

export function seoFields(): Field[] {
  return [
    {
      type: 'collapsible',
      label: 'SEO',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'seoTitle',
          type: 'text',
          maxLength: 70,
          admin: {
            description: 'Page title for search engines. Falls back to main title if empty.',
          },
        },
        {
          name: 'seoDescription',
          type: 'textarea',
          maxLength: 160,
          admin: {
            description: 'Meta description for search results. Falls back to excerpt if empty.',
          },
        },
        {
          name: 'canonicalUrl',
          type: 'text',
          admin: {
            description: 'External canonical URL if this content is originally published elsewhere.',
          },
        },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Open Graph image. Falls back to featured image if empty.',
          },
        },
      ],
    },
  ];
}
```

- [ ] **Step 10: Run all field factory tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/fields/`

Expected: All tests PASS (slug: 5, publishing: 4, seo: 4 = 13 total).

- [ ] **Step 11: Commit**

```bash
git add packages/collections/src/fields/
git commit -m "feat(collections): add shared field factories — slug, publishing, seo"
```

---

## Task 2: Publishing Hooks (publish-gate + auto-fields)

**Files:**
- Create: `packages/collections/src/hooks/publish-gate.ts`
- Create: `packages/collections/src/hooks/auto-fields.ts`
- Test: `packages/collections/src/hooks/publish-gate.test.ts`
- Test: `packages/collections/src/hooks/auto-fields.test.ts`

### Context

Two `beforeChange` hooks that get wired into every content collection via `defineContentCollection`:

1. **publish-gate** — prevents `_status: 'published'` unless `reviewStatus === 'approved'`. Respects `autoPublishPolicy`.
2. **auto-fields** — auto-sets `publishedAt` on first publish, `readingTime` from body word count, `excerpt` from body text if empty.

Payload `beforeChange` hooks receive `({ data, originalDoc, req, operation, collection })`. The `data` object is mutable — modify and return it.

- [ ] **Step 1: Write publish-gate tests**

Create `packages/collections/src/hooks/publish-gate.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';
import { createPublishGate } from './publish-gate';

// Mock req.payload.findByID for tenant lookup
const makeMockReq = (tenantPolicy: string = 'review_required') => ({
  payload: {
    findByID: vi.fn().mockResolvedValue({
      autoPublishPolicy: tenantPolicy,
    }),
  },
});

describe('createPublishGate', () => {
  const publishGate = createPublishGate();

  it('blocks publish when reviewStatus is not approved', async () => {
    const data = { _status: 'published', reviewStatus: 'draft', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq(),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result._status).toBe('draft'); // rejected
  });

  it('allows publish when reviewStatus is approved', async () => {
    const data = { _status: 'published', reviewStatus: 'approved', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq(),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result._status).toBe('published');
  });

  it('auto-publishes when tenant has auto_publish policy', async () => {
    const data = { _status: 'published', reviewStatus: 'draft', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq('auto_publish'),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result._status).toBe('published');
    expect(result.reviewStatus).toBe('approved');
  });

  it('does not interfere when _status is draft', async () => {
    const data = { _status: 'draft', reviewStatus: 'in_review', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq(),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result._status).toBe('draft');
    expect(result.reviewStatus).toBe('in_review');
  });

  it('handles missing tenant gracefully (no auto-publish bypass)', async () => {
    const data = { _status: 'published', reviewStatus: 'draft' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: { payload: { findByID: vi.fn().mockResolvedValue(null) } },
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result._status).toBe('draft'); // blocked
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/hooks/publish-gate.test.ts`

Expected: FAIL — module `./publish-gate` not found.

- [ ] **Step 3: Implement publish-gate**

Create `packages/collections/src/hooks/publish-gate.ts`:

```typescript
import type { CollectionBeforeChangeHook } from 'payload';

/**
 * Gates `_status` transitions to `published`.
 *
 * Rules:
 * - If tenant has `autoPublishPolicy: 'auto_publish'`, allow and set reviewStatus to 'approved'
 * - Otherwise, `_status: 'published'` requires `reviewStatus: 'approved'`
 * - If blocked, revert `_status` to `'draft'`
 */
export function createPublishGate(): CollectionBeforeChangeHook {
  return async ({ data, req, operation }) => {
    // Only gate when attempting to publish
    if (data._status !== 'published') return data;

    // Look up tenant for autoPublishPolicy
    const tenantId =
      typeof data.tenant === 'object' && data.tenant !== null
        ? (data.tenant as { id: string }).id
        : data.tenant;

    let autoPublish = false;

    if (tenantId) {
      try {
        const tenant = await req.payload.findByID({
          collection: 'tenants',
          id: tenantId,
          depth: 0,
        });
        autoPublish = tenant?.autoPublishPolicy === 'auto_publish';
      } catch {
        // Tenant lookup failed — fall through to normal gate
      }
    }

    if (autoPublish) {
      data.reviewStatus = 'approved';
      if (!data.publishedAt) {
        data.publishedAt = new Date().toISOString();
      }
      return data;
    }

    // Normal gate: must be approved to publish
    if (data.reviewStatus !== 'approved') {
      data._status = 'draft';
      return data;
    }

    return data;
  };
}
```

- [ ] **Step 4: Run publish-gate tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/hooks/publish-gate.test.ts`

Expected: All 5 tests PASS.

- [ ] **Step 5: Write auto-fields tests**

Create `packages/collections/src/hooks/auto-fields.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { createAutoFields } from './auto-fields';

describe('createAutoFields', () => {
  const autoFields = createAutoFields();

  it('sets publishedAt on first publish', async () => {
    const now = Date.now();
    const data = { _status: 'published' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.publishedAt).toBeDefined();
    const published = new Date(result.publishedAt).getTime();
    expect(published).toBeGreaterThanOrEqual(now - 1000);
    expect(published).toBeLessThanOrEqual(now + 1000);
  });

  it('does not overwrite existing publishedAt', async () => {
    const existing = '2026-01-01T00:00:00.000Z';
    const data = { _status: 'published', publishedAt: existing };
    const result = await autoFields({
      data,
      originalDoc: { publishedAt: existing },
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.publishedAt).toBe(existing);
  });

  it('does not set publishedAt for drafts', async () => {
    const data = { _status: 'draft' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.publishedAt).toBeUndefined();
  });

  it('calculates readingTime from body word count', async () => {
    // Simulate a Lexical root with paragraph text nodes
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: Array(476).fill('word').join(' ') }, // 476 words = 2 min
            ],
          },
        ],
      },
    };
    const data = { body };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.readingTime).toBe(2);
  });

  it('sets readingTime to 1 for short content', async () => {
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Hello world' }],
          },
        ],
      },
    };
    const data = { body };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.readingTime).toBe(1);
  });

  it('skips readingTime if no body field', async () => {
    const data = { title: 'No body' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.readingTime).toBeUndefined();
  });

  it('auto-generates excerpt from body text when empty', async () => {
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'A'.repeat(200) }],
          },
        ],
      },
    };
    const data = { body, excerpt: '' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.excerpt).toHaveLength(160);
  });

  it('does not overwrite existing excerpt', async () => {
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Some body text here' }],
          },
        ],
      },
    };
    const data = { body, excerpt: 'Custom excerpt' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);

    expect(result.excerpt).toBe('Custom excerpt');
  });
});
```

- [ ] **Step 6: Implement auto-fields**

Create `packages/collections/src/hooks/auto-fields.ts`:

```typescript
import type { CollectionBeforeChangeHook } from 'payload';

const WORDS_PER_MINUTE = 238;

/**
 * Recursively extract text from a Lexical editor state.
 */
function extractText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const n = node as Record<string, unknown>;

  if (n.type === 'text' && typeof n.text === 'string') {
    return n.text;
  }

  if (Array.isArray(n.children)) {
    return n.children.map(extractText).join(' ');
  }

  if (n.root && typeof n.root === 'object') {
    return extractText(n.root);
  }

  return '';
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Auto-computes fields on content collections:
 * - `publishedAt`: set on first publish (when `_status` transitions to `published`)
 * - `readingTime`: word count / 238, rounded up (only if `body` field exists)
 * - `excerpt`: first 160 chars of body text if excerpt is empty
 */
export function createAutoFields(): CollectionBeforeChangeHook {
  return async ({ data, originalDoc }) => {
    // Auto-set publishedAt on first publish
    if (
      data._status === 'published' &&
      !data.publishedAt &&
      !originalDoc?.publishedAt
    ) {
      data.publishedAt = new Date().toISOString();
    }

    // Auto-calculate readingTime and excerpt from body
    if (data.body) {
      const text = extractText(data.body);
      const words = countWords(text);
      data.readingTime = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

      // Auto-generate excerpt from body text if empty
      if (!data.excerpt && text.trim()) {
        data.excerpt = text.trim().slice(0, 160);
      }
    }

    return data;
  };
}
```

- [ ] **Step 7: Run auto-fields tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/hooks/auto-fields.test.ts`

Expected: All 8 tests PASS.

- [ ] **Step 8: Commit**

```bash
git add packages/collections/src/hooks/
git commit -m "feat(collections): add publish-gate and auto-fields beforeChange hooks"
```

---

## Task 3: Webhook Dispatcher

**Files:**
- Create: `packages/collections/src/hooks/webhook-dispatcher.ts`
- Test: `packages/collections/src/hooks/webhook-dispatcher.test.ts`

### Context

The `afterChange` hook fires after a document is saved. It detects `_status` transitions from non-published to published, looks up the tenant's `webhookUrl` and `webhookSecret`, computes an HMAC-SHA256 signature, and POSTs the payload. Failures are logged but never throw — webhook failure must not block saves.

The `@prism/collections` package depends on `payload` (which runs in Node.js), so `node:crypto` is available.

- [ ] **Step 1: Write webhook dispatcher tests**

Create `packages/collections/src/hooks/webhook-dispatcher.test.ts`:

```typescript
import { createHmac } from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createWebhookDispatcher } from './webhook-dispatcher';

const mockFetch = vi.fn();

describe('createWebhookDispatcher', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockResolvedValue({ ok: true, status: 200 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const dispatcher = createWebhookDispatcher('posts');

  const makeTenant = (overrides = {}) => ({
    id: 't1',
    slug: 'einstein-labs',
    webhookUrl: 'https://example.com/webhook',
    webhookSecret: 'test-secret-123',
    ...overrides,
  });

  const makeArgs = (doc: any, previousDoc: any, tenant: any) => ({
    doc,
    previousDoc,
    req: {
      payload: {
        findByID: vi.fn().mockResolvedValue(tenant),
      },
    },
    operation: 'update' as const,
    collection: { slug: 'posts' },
  });

  it('fires webhook when _status transitions to published', async () => {
    const tenant = makeTenant();
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, tenant) as any);

    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://example.com/webhook');
    expect(options.method).toBe('POST');

    // Verify HMAC signature
    const body = options.body;
    const expectedSig = `sha256=${createHmac('sha256', 'test-secret-123').update(body).digest('hex')}`;
    expect(options.headers['x-prism-signature']).toBe(expectedSig);

    // Verify payload shape
    const payload = JSON.parse(body);
    expect(payload.event).toBe('content.published');
    expect(payload.collection).toBe('posts');
    expect(payload.tenant).toBe('einstein-labs');
    expect(payload.doc.id).toBe('p1');
    expect(payload.doc.slug).toBe('hello');
    expect(payload.doc.title).toBe('Hello');
  });

  it('does not fire when _status does not change to published', async () => {
    const doc = { _status: 'draft', tenant: 't1' };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, makeTenant()) as any);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('does not fire when already published (no transition)', async () => {
    const doc = { _status: 'published', tenant: 't1' };
    const previousDoc = { _status: 'published' };

    await dispatcher(makeArgs(doc, previousDoc, makeTenant()) as any);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('skips when tenant has no webhookUrl', async () => {
    const tenant = makeTenant({ webhookUrl: '' });
    const doc = { _status: 'published', tenant: 't1' };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, tenant) as any);

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('does not throw when fetch fails', async () => {
    mockFetch.mockRejectedValue(new Error('network down'));
    const tenant = makeTenant();
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    // Should not throw
    await expect(
      dispatcher(makeArgs(doc, previousDoc, tenant) as any),
    ).resolves.not.toThrow();
  });

  it('includes x-prism-event and x-prism-delivery headers', async () => {
    const tenant = makeTenant();
    const doc = {
      id: 'p1',
      slug: 'hello',
      title: 'Hello',
      _status: 'published',
      tenant: 't1',
      publishedAt: '2026-05-04T12:00:00.000Z',
    };
    const previousDoc = { _status: 'draft' };

    await dispatcher(makeArgs(doc, previousDoc, tenant) as any);

    const headers = mockFetch.mock.calls[0][1].headers;
    expect(headers['x-prism-event']).toBe('content.published');
    expect(headers['x-prism-delivery']).toBeDefined();
    expect(typeof headers['x-prism-delivery']).toBe('string');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/hooks/webhook-dispatcher.test.ts`

Expected: FAIL — module `./webhook-dispatcher` not found.

- [ ] **Step 3: Implement webhook-dispatcher**

Create `packages/collections/src/hooks/webhook-dispatcher.ts`:

```typescript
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
    } catch (err) {
      // Fire-and-forget — log but never throw
      console.error(
        `[webhook] Failed to deliver ${collectionSlug} publish event for doc ${doc.id}:`,
        err instanceof Error ? err.message : err,
      );
    }
  };
}
```

- [ ] **Step 4: Run webhook dispatcher tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/hooks/webhook-dispatcher.test.ts`

Expected: All 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/collections/src/hooks/webhook-dispatcher.ts packages/collections/src/hooks/webhook-dispatcher.test.ts
git commit -m "feat(collections): add HMAC-signed webhook dispatcher afterChange hook"
```

---

## Task 4: Lexical Editor Config + Page Layout Blocks

**Files:**
- Create: `packages/collections/src/editor/rich-text-body.ts`
- Create: `packages/collections/src/blocks/hero.ts`
- Create: `packages/collections/src/blocks/content-block.ts`
- Create: `packages/collections/src/blocks/cta.ts`
- Create: `packages/collections/src/blocks/features.ts`
- Create: `packages/collections/src/blocks/faq.ts`
- Test: `packages/collections/src/editor/rich-text-body.test.ts`
- Test: `packages/collections/src/blocks/blocks.test.ts`

### Context

The `richTextBodyEditor()` factory configures Payload's Lexical editor with the enhanced block set. It uses Payload's exported features from `@payloadcms/richtext-lexical`. The `CodeBlock` is a premade block from Payload — import it directly. Callout is a custom Payload block (not a Lexical node) configured via `BlocksFeature`.

Page layout blocks are standard Payload `Block` definitions used in the Pages collection's `blocks` field.

- [ ] **Step 1: Write the page layout block tests**

Create `packages/collections/src/blocks/blocks.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { HeroBlock } from './hero';
import { ContentBlock } from './content-block';
import { CtaBlock } from './cta';
import { FeaturesBlock } from './features';
import { FaqBlock } from './faq';

describe('Page layout blocks', () => {
  it('HeroBlock has correct slug and fields', () => {
    expect(HeroBlock.slug).toBe('hero');
    const names = HeroBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('subheading');
    expect(names).toContain('backgroundImage');
    expect(names).toContain('ctaLabel');
    expect(names).toContain('ctaLink');
  });

  it('ContentBlock has correct slug and a body richText field', () => {
    expect(ContentBlock.slug).toBe('contentSection');
    const bodyField = ContentBlock.fields.find(
      (f) => 'name' in f && f.name === 'body',
    );
    expect(bodyField).toBeDefined();
    if (bodyField && 'type' in bodyField) {
      expect(bodyField.type).toBe('richText');
    }
  });

  it('CtaBlock has correct slug and fields', () => {
    expect(CtaBlock.slug).toBe('cta');
    const names = CtaBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('description');
    expect(names).toContain('buttonLabel');
    expect(names).toContain('buttonLink');
    expect(names).toContain('variant');
  });

  it('FeaturesBlock has correct slug and items array', () => {
    expect(FeaturesBlock.slug).toBe('features');
    const names = FeaturesBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('items');
  });

  it('FaqBlock has correct slug and items array', () => {
    expect(FaqBlock.slug).toBe('faq');
    const names = FaqBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('items');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/blocks/blocks.test.ts`

Expected: FAIL — modules not found.

- [ ] **Step 3: Implement the 5 page layout blocks**

Create `packages/collections/src/blocks/hero.ts`:

```typescript
import type { Block } from 'payload';

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    { name: 'backgroundImage', type: 'upload', relationTo: 'media' },
    { name: 'ctaLabel', type: 'text', admin: { description: 'Button text' } },
    { name: 'ctaLink', type: 'text', admin: { description: 'Button URL' } },
  ],
};
```

Create `packages/collections/src/blocks/content-block.ts`:

```typescript
import type { Block } from 'payload';

export const ContentBlock: Block = {
  slug: 'contentSection',
  labels: { singular: 'Content', plural: 'Content Sections' },
  fields: [
    {
      name: 'body',
      type: 'richText',
      required: true,
    },
  ],
};
```

Create `packages/collections/src/blocks/cta.ts`:

```typescript
import type { Block } from 'payload';

export const CtaBlock: Block = {
  slug: 'cta',
  labels: { singular: 'Call to Action', plural: 'CTAs' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    { name: 'buttonLabel', type: 'text', required: true },
    { name: 'buttonLink', type: 'text', required: true },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'primary',
      options: [
        { label: 'Primary', value: 'primary' },
        { label: 'Secondary', value: 'secondary' },
      ],
    },
  ],
};
```

Create `packages/collections/src/blocks/features.ts`:

```typescript
import type { Block } from 'payload';

export const FeaturesBlock: Block = {
  slug: 'features',
  labels: { singular: 'Features', plural: 'Features' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'icon', type: 'text', admin: { description: 'Icon name or emoji' } },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
};
```

Create `packages/collections/src/blocks/faq.ts`:

```typescript
import type { Block } from 'payload';

export const FaqBlock: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'richText', required: true },
      ],
    },
  ],
};
```

- [ ] **Step 4: Run block tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/blocks/blocks.test.ts`

Expected: All 5 tests PASS.

- [ ] **Step 5: Write the Lexical editor factory test**

Create `packages/collections/src/editor/rich-text-body.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { richTextBodyEditor } from './rich-text-body';

describe('richTextBodyEditor', () => {
  it('returns a function (Lexical editor provider)', () => {
    const editor = richTextBodyEditor();
    // lexicalEditor() returns a LexicalRichTextAdapterProvider (async function)
    expect(editor).toBeTypeOf('function');
  });
});
```

- [ ] **Step 6: Implement richTextBodyEditor**

Create `packages/collections/src/editor/rich-text-body.ts`:

```typescript
import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  CodeBlock,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineCodeFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  StrikethroughFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical';
import type { Block } from 'payload';

/**
 * Callout/admonition block for use inside the Lexical editor.
 * Variants: info, warning, tip, danger.
 */
const CalloutBlock: Block = {
  slug: 'callout',
  labels: { singular: 'Callout', plural: 'Callouts' },
  fields: [
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'info',
      required: true,
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Warning', value: 'warning' },
        { label: 'Tip', value: 'tip' },
        { label: 'Danger', value: 'danger' },
      ],
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
  ],
};

/**
 * Pre-configured Lexical editor for content body fields.
 *
 * Includes standard formatting + enhanced blocks:
 * - CodeBlock (premade from Payload, with language selector)
 * - Callout (info/warning/tip/danger)
 * - Table (experimental)
 * - Upload/embedded media
 */
export function richTextBodyEditor() {
  return lexicalEditor({
    features: [
      // Toolbars
      FixedToolbarFeature(),
      InlineToolbarFeature(),
      // Formatting
      BoldFeature(),
      ItalicFeature(),
      StrikethroughFeature(),
      InlineCodeFeature(),
      // Structure
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      OrderedListFeature(),
      UnorderedListFeature(),
      BlockquoteFeature(),
      HorizontalRuleFeature(),
      LinkFeature(),
      UploadFeature(),
      // Enhanced blocks
      BlocksFeature({
        blocks: [CodeBlock(), CalloutBlock],
      }),
      EXPERIMENTAL_TableFeature(),
    ],
  });
}
```

- [ ] **Step 7: Run editor tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/editor/rich-text-body.test.ts`

Expected: PASS. Note: this is a light test since the full Lexical initialization requires Payload's runtime. The factory just returns a provider function.

- [ ] **Step 8: Commit**

```bash
git add packages/collections/src/blocks/ packages/collections/src/editor/
git commit -m "feat(collections): add Lexical editor config and page layout blocks"
```

---

## Task 5: Content Collection Builder

**Files:**
- Create: `packages/collections/src/content-collection.ts`
- Test: `packages/collections/src/content-collection.test.ts`

### Context

`defineContentCollection()` is the DRY factory that wires up versioning, access control, publishing fields, SEO fields, hooks, and admin defaults for any content collection. Each of the 6 new collections will call this instead of duplicating config.

- [ ] **Step 1: Write the content collection builder test**

Create `packages/collections/src/content-collection.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { defineContentCollection } from './content-collection';

describe('defineContentCollection', () => {
  const collection = defineContentCollection({
    slug: 'test-content',
    fields: [
      { name: 'title', type: 'text', required: true },
      { name: 'body', type: 'richText' },
    ],
    admin: { useAsTitle: 'title' },
  });

  it('sets the slug', () => {
    expect(collection.slug).toBe('test-content');
  });

  it('enables versions with drafts', () => {
    expect(collection.versions).toBeDefined();
    if (typeof collection.versions === 'object' && collection.versions !== null) {
      expect(collection.versions.drafts).toBe(true);
      expect(collection.versions.maxPerDoc).toBe(25);
    }
  });

  it('sets tenant-scoped access control', () => {
    expect(collection.access?.read).toBeDefined();
    expect(collection.access?.create).toBeDefined();
    expect(collection.access?.update).toBeDefined();
    expect(collection.access?.delete).toBeDefined();
  });

  it('injects publishing fields (reviewStatus + publishedAt) by default', () => {
    const allFieldNames = collection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(allFieldNames).toContain('reviewStatus');
    expect(allFieldNames).toContain('publishedAt');
  });

  it('includes the user-provided fields', () => {
    const allFieldNames = collection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(allFieldNames).toContain('title');
    expect(allFieldNames).toContain('body');
  });

  it('omits reviewStatus when includeReviewStatus is false', () => {
    const noReview = defineContentCollection({
      slug: 'docs',
      fields: [{ name: 'title', type: 'text' }],
      includeReviewStatus: false,
    });
    const allFieldNames = noReview.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(allFieldNames).not.toContain('reviewStatus');
    expect(allFieldNames).toContain('publishedAt');
  });

  it('includes SEO fields when includeSeoFields is true', () => {
    const withSeo = defineContentCollection({
      slug: 'posts',
      fields: [{ name: 'title', type: 'text' }],
      includeSeoFields: true,
    });
    // SEO fields are inside a collapsible group — check for the group
    const hasCollapsible = withSeo.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('has beforeChange and afterChange hooks', () => {
    expect(collection.hooks?.beforeChange).toBeDefined();
    expect(collection.hooks?.beforeChange?.length).toBeGreaterThanOrEqual(2); // publish-gate + auto-fields
    expect(collection.hooks?.afterChange).toBeDefined();
    expect(collection.hooks?.afterChange?.length).toBeGreaterThanOrEqual(1); // webhook dispatcher
  });

  it('allows overriding versions config', () => {
    const custom = defineContentCollection({
      slug: 'custom',
      fields: [],
      versions: { drafts: true, maxPerDoc: 10 },
    });
    if (typeof custom.versions === 'object' && custom.versions !== null) {
      expect(custom.versions.maxPerDoc).toBe(10);
    }
  });

  it('passes admin config through', () => {
    expect(collection.admin?.useAsTitle).toBe('title');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/content-collection.test.ts`

Expected: FAIL — module `./content-collection` not found.

- [ ] **Step 3: Implement defineContentCollection**

Create `packages/collections/src/content-collection.ts`:

```typescript
import type { CollectionConfig, Field } from 'payload';
import {
  tenantScopedRead,
  tenantScopedWrite,
} from './access/tenant-scoped';
import { publishingFields } from './fields/publishing';
import { seoFields } from './fields/seo';
import { createAutoFields } from './hooks/auto-fields';
import { createPublishGate } from './hooks/publish-gate';
import { createWebhookDispatcher } from './hooks/webhook-dispatcher';

export interface ContentCollectionConfig {
  slug: string;
  fields: Field[];
  admin?: Partial<CollectionConfig['admin']>;
  versions?: CollectionConfig['versions'];
  includeReviewStatus?: boolean;
  includeSeoFields?: boolean;
}

/**
 * Factory for content collections with standard config:
 * - Versioning with drafts enabled
 * - Tenant-scoped access control
 * - Publishing pipeline hooks (gate + auto-fields + webhook)
 * - Optional SEO fields group
 */
export function defineContentCollection(
  config: ContentCollectionConfig,
): CollectionConfig {
  const {
    slug,
    fields: userFields,
    admin: userAdmin,
    versions,
    includeReviewStatus = true,
    includeSeoFields = false,
  } = config;

  const allFields: Field[] = [
    ...userFields,
    ...publishingFields({ includeReviewStatus }),
    ...(includeSeoFields ? seoFields() : []),
  ];

  return {
    slug,
    admin: {
      useAsTitle: 'title',
      ...userAdmin,
    },
    versions: versions ?? {
      drafts: true,
      maxPerDoc: 25,
    },
    access: {
      read: tenantScopedRead,
      create: tenantScopedWrite,
      update: tenantScopedWrite,
      delete: tenantScopedWrite,
    },
    hooks: {
      beforeChange: [createPublishGate(), createAutoFields()],
      afterChange: [createWebhookDispatcher(slug)],
    },
    fields: allFields,
  };
}
```

- [ ] **Step 4: Run tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/content-collection.test.ts`

Expected: All 9 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/collections/src/content-collection.ts packages/collections/src/content-collection.test.ts
git commit -m "feat(collections): add defineContentCollection builder factory"
```

---

## Task 6: Posts + Newsletters + Case Studies Collections

**Files:**
- Create: `packages/collections/src/posts.ts`
- Create: `packages/collections/src/newsletters.ts`
- Create: `packages/collections/src/case-studies.ts`
- Test: `packages/collections/src/posts.test.ts`
- Test: `packages/collections/src/newsletters.test.ts`
- Test: `packages/collections/src/case-studies.test.ts`

### Context

These three collections have the richest field sets and follow the full publishing pipeline with `reviewStatus`. They all use `defineContentCollection()` from Task 5.

- [ ] **Step 1: Write Posts collection test**

Create `packages/collections/src/posts.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { Posts } from './posts';

describe('Posts collection', () => {
  it('has slug "posts"', () => {
    expect(Posts.slug).toBe('posts');
  });

  it('uses title as admin useAsTitle', () => {
    expect(Posts.admin?.useAsTitle).toBe('title');
  });

  it('has required content fields', () => {
    const fieldNames = Posts.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('excerpt');
    expect(fieldNames).toContain('author');
    expect(fieldNames).toContain('tags');
    expect(fieldNames).toContain('featuredImage');
    expect(fieldNames).toContain('readingTime');
  });

  it('has publishing fields', () => {
    const fieldNames = Posts.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });

  it('has SEO fields (collapsible group)', () => {
    const hasCollapsible = Posts.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('enables versioning with drafts', () => {
    expect(Posts.versions).toBeDefined();
    if (typeof Posts.versions === 'object' && Posts.versions !== null) {
      expect(Posts.versions.drafts).toBe(true);
    }
  });

  it('has beforeChange and afterChange hooks', () => {
    expect(Posts.hooks?.beforeChange?.length).toBeGreaterThanOrEqual(2);
    expect(Posts.hooks?.afterChange?.length).toBeGreaterThanOrEqual(1);
  });
});
```

- [ ] **Step 2: Implement Posts collection**

Create `packages/collections/src/posts.ts`:

```typescript
import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const Posts = defineContentCollection({
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'reviewStatus', '_status', 'publishedAt'],
    description: 'Blog articles with full SEO support.',
  },
  includeSeoFields: true,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: richTextBodyEditor(),
    },
    {
      name: 'excerpt',
      type: 'textarea',
      admin: {
        description: 'Short summary. Auto-generated from body if left empty.',
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      required: true,
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Auto-calculated from body word count.',
      },
    },
  ],
});
```

- [ ] **Step 3: Run Posts test**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/posts.test.ts`

Expected: All 7 tests PASS.

- [ ] **Step 4: Write Newsletters collection test**

Create `packages/collections/src/newsletters.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { Newsletters } from './newsletters';

describe('Newsletters collection', () => {
  it('has slug "newsletters"', () => {
    expect(Newsletters.slug).toBe('newsletters');
  });

  it('has required content fields', () => {
    const fieldNames = Newsletters.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('subject');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('preheader');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('author');
    expect(fieldNames).toContain('tags');
    expect(fieldNames).toContain('sentAt');
    expect(fieldNames).toContain('recipientCount');
  });

  it('has publishing fields', () => {
    const fieldNames = Newsletters.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });

  it('uses subject as admin title', () => {
    expect(Newsletters.admin?.useAsTitle).toBe('subject');
  });
});
```

- [ ] **Step 5: Implement Newsletters collection**

Create `packages/collections/src/newsletters.ts`:

```typescript
import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const Newsletters = defineContentCollection({
  slug: 'newsletters',
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'reviewStatus', '_status', 'sentAt', 'publishedAt'],
    description: 'Email newsletter content. Sent via external provider in Phase 4.',
  },
  fields: [
    { name: 'subject', type: 'text', required: true },
    slugField(),
    {
      name: 'preheader',
      type: 'text',
      maxLength: 150,
      admin: { description: 'Email preview text shown in inbox (max 150 chars).' },
    },
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: richTextBodyEditor(),
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'sentAt',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'Set when email is dispatched (Phase 4).',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'recipientCount',
      type: 'number',
      admin: {
        readOnly: true,
        description: 'Set by email provider callback (Phase 4).',
      },
    },
  ],
});
```

- [ ] **Step 6: Run Newsletters test**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/newsletters.test.ts`

Expected: All 4 tests PASS.

- [ ] **Step 7: Write Case Studies collection test**

Create `packages/collections/src/case-studies.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { CaseStudies } from './case-studies';

describe('CaseStudies collection', () => {
  it('has slug "case-studies"', () => {
    expect(CaseStudies.slug).toBe('case-studies');
  });

  it('has required content fields', () => {
    const fieldNames = CaseStudies.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('client');
    expect(fieldNames).toContain('industry');
    expect(fieldNames).toContain('outcome');
    expect(fieldNames).toContain('metrics');
    expect(fieldNames).toContain('testimonial');
    expect(fieldNames).toContain('relatedPosts');
    expect(fieldNames).toContain('featuredImage');
  });

  it('has publishing and SEO fields', () => {
    const fieldNames = CaseStudies.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
    const hasCollapsible = CaseStudies.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('metrics is an array with label/value/unit fields', () => {
    const metrics = CaseStudies.fields.find(
      (f) => 'name' in f && f.name === 'metrics',
    );
    expect(metrics).toBeDefined();
    if (metrics && 'type' in metrics) {
      expect(metrics.type).toBe('array');
    }
  });

  it('testimonial is a group with quote/author/role/avatar', () => {
    const testimonial = CaseStudies.fields.find(
      (f) => 'name' in f && f.name === 'testimonial',
    );
    expect(testimonial).toBeDefined();
    if (testimonial && 'type' in testimonial) {
      expect(testimonial.type).toBe('group');
    }
  });
});
```

- [ ] **Step 8: Implement Case Studies collection**

Create `packages/collections/src/case-studies.ts`:

```typescript
import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const CaseStudies = defineContentCollection({
  slug: 'case-studies',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'reviewStatus', '_status', 'publishedAt'],
    description: 'Client success stories with structured metrics.',
  },
  includeSeoFields: true,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: richTextBodyEditor(),
    },
    { name: 'client', type: 'text', admin: { description: 'Client or company name.' } },
    { name: 'industry', type: 'text', admin: { description: 'Client industry.' } },
    {
      name: 'outcome',
      type: 'textarea',
      admin: { description: 'One-line result summary.' },
    },
    {
      name: 'metrics',
      type: 'array',
      admin: { description: 'Key results (e.g. "Revenue: +45%").' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        { name: 'unit', type: 'text', admin: { description: 'e.g. %, $, x' } },
      ],
    },
    {
      name: 'testimonial',
      type: 'group',
      admin: { description: 'Client testimonial quote.' },
      fields: [
        { name: 'quote', type: 'textarea' },
        { name: 'author', type: 'text', admin: { description: 'Person who gave the quote.' } },
        { name: 'role', type: 'text', admin: { description: 'Their role/title.' } },
        { name: 'avatar', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'relatedPosts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      admin: { description: 'Blog posts related to this case study.' },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
  ],
});
```

- [ ] **Step 9: Run all three collection tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/posts.test.ts src/newsletters.test.ts src/case-studies.test.ts`

Expected: All tests PASS (Posts: 7, Newsletters: 4, CaseStudies: 5 = 16 total).

- [ ] **Step 10: Commit**

```bash
git add packages/collections/src/posts.ts packages/collections/src/posts.test.ts packages/collections/src/newsletters.ts packages/collections/src/newsletters.test.ts packages/collections/src/case-studies.ts packages/collections/src/case-studies.test.ts
git commit -m "feat(collections): add Posts, Newsletters, Case Studies collections"
```

---

## Task 7: Docs + Snippets + Pages Collections

**Files:**
- Create: `packages/collections/src/docs-collection.ts`
- Create: `packages/collections/src/snippets.ts`
- Create: `packages/collections/src/pages.ts`
- Test: `packages/collections/src/docs-collection.test.ts`
- Test: `packages/collections/src/snippets.test.ts`
- Test: `packages/collections/src/pages.test.ts`

### Context

Docs has no `reviewStatus` (publishes directly via Payload's draft toggle). Snippets uses Payload's `code` field type. Pages uses the `blocks` field with the 5 layout blocks from Task 4.

- [ ] **Step 1: Write Docs collection test**

Create `packages/collections/src/docs-collection.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { DocsCollection } from './docs-collection';

describe('DocsCollection', () => {
  it('has slug "docs"', () => {
    expect(DocsCollection.slug).toBe('docs');
  });

  it('has required content fields', () => {
    const fieldNames = DocsCollection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('section');
    expect(fieldNames).toContain('order');
    expect(fieldNames).toContain('versionTag');
  });

  it('has publishedAt but NOT reviewStatus', () => {
    const fieldNames = DocsCollection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('publishedAt');
    expect(fieldNames).not.toContain('reviewStatus');
  });

  it('has the correct default columns', () => {
    expect(DocsCollection.admin?.defaultColumns).toEqual([
      'title', 'section', 'order', 'versionTag', '_status',
    ]);
  });
});
```

- [ ] **Step 2: Implement Docs collection**

Create `packages/collections/src/docs-collection.ts`:

```typescript
import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const DocsCollection = defineContentCollection({
  slug: 'docs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'section', 'order', 'versionTag', '_status'],
    description: 'Technical documentation with section ordering.',
  },
  includeReviewStatus: false,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: richTextBodyEditor(),
    },
    {
      name: 'section',
      type: 'text',
      admin: { description: 'Grouping label (e.g. "Getting Started", "API Reference").' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { description: 'Sort position within section.' },
    },
    {
      name: 'versionTag',
      type: 'text',
      admin: { description: 'Documentation version (e.g. "v2.1").' },
    },
  ],
});
```

- [ ] **Step 3: Run Docs test**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/docs-collection.test.ts`

Expected: All 4 tests PASS.

- [ ] **Step 4: Write Snippets collection test**

Create `packages/collections/src/snippets.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { Snippets } from './snippets';

describe('Snippets collection', () => {
  it('has slug "snippets"', () => {
    expect(Snippets.slug).toBe('snippets');
  });

  it('has required content fields', () => {
    const fieldNames = Snippets.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('language');
    expect(fieldNames).toContain('code');
    expect(fieldNames).toContain('description');
    expect(fieldNames).toContain('tags');
  });

  it('language field has correct options', () => {
    const langField = Snippets.fields.find(
      (f) => 'name' in f && f.name === 'language',
    );
    expect(langField).toBeDefined();
    if (langField && 'options' in langField && Array.isArray(langField.options)) {
      const values = langField.options.map((o: any) =>
        typeof o === 'string' ? o : o.value,
      );
      expect(values).toContain('typescript');
      expect(values).toContain('python');
      expect(values).toContain('bash');
    }
  });

  it('code field has type "code"', () => {
    const codeField = Snippets.fields.find(
      (f) => 'name' in f && f.name === 'code',
    );
    expect(codeField).toBeDefined();
    if (codeField && 'type' in codeField) {
      expect(codeField.type).toBe('code');
    }
  });

  it('has publishing fields', () => {
    const fieldNames = Snippets.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });
});
```

- [ ] **Step 5: Implement Snippets collection**

Create `packages/collections/src/snippets.ts`:

```typescript
import { defineContentCollection } from './content-collection';
import { slugField } from './fields/slug';

export const Snippets = defineContentCollection({
  slug: 'snippets',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'language', 'reviewStatus', '_status'],
    description: 'Reusable code blocks for embedding in posts or standalone reference.',
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'language',
      type: 'select',
      required: true,
      defaultValue: 'typescript',
      options: [
        { label: 'TypeScript', value: 'typescript' },
        { label: 'JavaScript', value: 'javascript' },
        { label: 'Python', value: 'python' },
        { label: 'Bash', value: 'bash' },
        { label: 'JSON', value: 'json' },
        { label: 'YAML', value: 'yaml' },
        { label: 'Go', value: 'go' },
        { label: 'Rust', value: 'rust' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'code',
      type: 'code',
      required: true,
      admin: { description: 'The snippet content.' },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: { description: 'What this snippet does.' },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
  ],
});
```

- [ ] **Step 6: Run Snippets test**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/snippets.test.ts`

Expected: All 5 tests PASS.

- [ ] **Step 7: Write Pages collection test**

Create `packages/collections/src/pages.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { Pages } from './pages';

describe('Pages collection', () => {
  it('has slug "pages"', () => {
    expect(Pages.slug).toBe('pages');
  });

  it('has required content fields', () => {
    const fieldNames = Pages.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('layout');
  });

  it('has SEO fields', () => {
    const hasCollapsible = Pages.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('layout field has type "blocks" with 5 block types', () => {
    const layout = Pages.fields.find(
      (f) => 'name' in f && f.name === 'layout',
    );
    expect(layout).toBeDefined();
    if (layout && 'type' in layout) {
      expect(layout.type).toBe('blocks');
    }
    if (layout && 'blocks' in layout && Array.isArray(layout.blocks)) {
      const slugs = layout.blocks.map((b: any) => b.slug);
      expect(slugs).toContain('hero');
      expect(slugs).toContain('contentSection');
      expect(slugs).toContain('cta');
      expect(slugs).toContain('features');
      expect(slugs).toContain('faq');
      expect(slugs).toHaveLength(5);
    }
  });

  it('has publishing fields', () => {
    const fieldNames = Pages.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });
});
```

- [ ] **Step 8: Implement Pages collection**

Create `packages/collections/src/pages.ts`:

```typescript
import { defineContentCollection } from './content-collection';
import { ContentBlock } from './blocks/content-block';
import { CtaBlock } from './blocks/cta';
import { FaqBlock } from './blocks/faq';
import { FeaturesBlock } from './blocks/features';
import { HeroBlock } from './blocks/hero';
import { slugField } from './fields/slug';

export const Pages = defineContentCollection({
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'reviewStatus', '_status', 'publishedAt'],
    description: 'Freeform pages built from layout blocks.',
  },
  includeSeoFields: true,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField({ pathStyle: true }),
    {
      name: 'layout',
      type: 'blocks',
      required: true,
      blocks: [HeroBlock, ContentBlock, CtaBlock, FeaturesBlock, FaqBlock],
      admin: { description: 'Build the page from reusable layout sections.' },
    },
  ],
});
```

- [ ] **Step 9: Run all three collection tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test -- src/docs-collection.test.ts src/snippets.test.ts src/pages.test.ts`

Expected: All tests PASS (Docs: 4, Snippets: 5, Pages: 5 = 14 total).

- [ ] **Step 10: Commit**

```bash
git add packages/collections/src/docs-collection.ts packages/collections/src/docs-collection.test.ts packages/collections/src/snippets.ts packages/collections/src/snippets.test.ts packages/collections/src/pages.ts packages/collections/src/pages.test.ts
git commit -m "feat(collections): add Docs, Snippets, Pages collections"
```

---

## Task 8: Wire Collections into Payload Config + Update Exports

**Files:**
- Modify: `packages/collections/src/index.ts`
- Modify: `packages/collections/package.json` (exports map)
- Modify: `apps/cms/src/payload.config.ts`

### Context

Register all 6 new collections in the barrel export, update `package.json` exports map, import them in the Payload config, and add them to the multi-tenant plugin's `collections` map.

- [ ] **Step 1: Update the barrel export**

Modify `packages/collections/src/index.ts` to export all 10 collections:

```typescript
export { Authors } from './authors';
export { CaseStudies } from './case-studies';
export { DocsCollection } from './docs-collection';
export { Media } from './media';
export { Newsletters } from './newsletters';
export { Pages } from './pages';
export { Posts } from './posts';
export { Snippets } from './snippets';
export { Tags } from './tags';
export { Tenants } from './tenants';
```

- [ ] **Step 2: Update package.json exports map**

Add new collection entries to `packages/collections/package.json` exports:

```json
{
  "exports": {
    ".": "./src/index.ts",
    "./tenants": "./src/tenants.ts",
    "./authors": "./src/authors.ts",
    "./tags": "./src/tags.ts",
    "./media": "./src/media.ts",
    "./posts": "./src/posts.ts",
    "./newsletters": "./src/newsletters.ts",
    "./case-studies": "./src/case-studies.ts",
    "./docs": "./src/docs-collection.ts",
    "./snippets": "./src/snippets.ts",
    "./pages": "./src/pages.ts"
  }
}
```

- [ ] **Step 3: Update payload.config.ts**

Modify `apps/cms/src/payload.config.ts`:

1. Update the import from `@prism/collections`:

```typescript
import {
  Authors,
  CaseStudies,
  DocsCollection,
  Media,
  Newsletters,
  Pages,
  Posts,
  Snippets,
  Tags,
  Tenants,
} from '@prism/collections';
```

2. Update the `collections` array:

```typescript
collections: [
  Tenants,
  Authors,
  Tags,
  Media,
  Posts,
  Newsletters,
  CaseStudies,
  DocsCollection,
  Snippets,
  Pages,
],
```

3. Add new collections to the multi-tenant plugin:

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

- [ ] **Step 4: Add `@payloadcms/richtext-lexical` as a dependency of `@prism/collections`**

The `richTextBodyEditor()` factory imports from `@payloadcms/richtext-lexical`, which needs to be listed in the collections package's dependencies.

Modify `packages/collections/package.json` dependencies:

```json
{
  "dependencies": {
    "payload": "3.84.1",
    "@payloadcms/richtext-lexical": "3.84.1"
  }
}
```

Then run: `cd /Users/abhishek/prism && pnpm install`

- [ ] **Step 5: Run typecheck on the whole monorepo**

Run: `cd /Users/abhishek/prism && pnpm typecheck`

Expected: All packages pass typecheck. Fix any type errors.

- [ ] **Step 6: Run all collection tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test`

Expected: All tests PASS — original Phase 1 tests (tenants, authors, tags, media, tenant-scoped access) plus all new Phase 2 tests.

- [ ] **Step 7: Commit**

```bash
git add packages/collections/src/index.ts packages/collections/package.json apps/cms/src/payload.config.ts
git commit -m "feat: wire 6 content collections into Payload config and multi-tenant plugin"
```

---

## Task 9: SDK Updates (`@prism/core` + `@prism/types`)

**Files:**
- Modify: `packages/core/src/client.ts`
- Modify: `packages/core/src/types.ts`
- Modify: `packages/core/src/client.test.ts`

### Context

Extend the SDK client with resource accessors for all 6 new collections. Replace the `PostStub` placeholder with a more complete interface until `@prism/types` is regenerated. Add tests for the new accessors.

The `caseStudies` JS property maps to `/api/case-studies` (slug uses hyphen, property uses camelCase).

- [ ] **Step 1: Update types.ts — replace PostStub with a real Post interface and add others**

Modify `packages/core/src/types.ts`:

```typescript
export interface PrismClientOptions {
  baseUrl: string;
  apiKey: string;
  fetch?: typeof globalThis.fetch;
  retry?: RetryOptions;
  cache?: RequestCache;
  signal?: AbortSignal;
}

export interface RetryOptions {
  maxAttempts: number;
  baseDelayMs: number;
}

export interface ListResult<T> {
  docs: T[];
  totalDocs: number;
  page: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface ListQuery {
  limit?: number;
  page?: number;
  sort?: string;
  where?: Record<string, unknown>;
  depth?: number;
  draft?: boolean;
}

/** Base fields shared by all content collections */
interface ContentBase {
  id: string;
  slug: string;
  tenant: string | { id: string };
  _status?: 'draft' | 'published';
  reviewStatus?: 'draft' | 'in_review' | 'approved';
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post extends ContentBase {
  title: string;
  excerpt?: string;
  author: string | { id: string; name?: string };
  tags?: Array<string | { id: string }>;
  featuredImage?: string | { id: string; url?: string };
  readingTime?: number;
}

export interface Newsletter extends ContentBase {
  subject: string;
  preheader?: string;
  author?: string | { id: string };
  tags?: Array<string | { id: string }>;
  sentAt?: string;
  recipientCount?: number;
}

export interface CaseStudy extends ContentBase {
  title: string;
  client?: string;
  industry?: string;
  outcome?: string;
  relatedPosts?: Array<string | { id: string }>;
  featuredImage?: string | { id: string; url?: string };
}

export interface Doc extends ContentBase {
  title: string;
  section?: string;
  order?: number;
  versionTag?: string;
}

export interface Snippet extends ContentBase {
  title: string;
  language: string;
  code: string;
  description?: string;
  tags?: Array<string | { id: string }>;
}

export interface Page extends ContentBase {
  title: string;
  layout?: unknown[];
}
```

- [ ] **Step 2: Update client.ts — add 5 new resource accessors**

Modify `packages/core/src/client.ts`. Replace the `PostStub` import with the new types, and add all resource accessors.

Update the import at the top:

```typescript
import type {
  CaseStudy,
  Doc,
  ListQuery,
  ListResult,
  Newsletter,
  Page,
  Post,
  PrismClientOptions,
  RetryOptions,
  Snippet,
} from './types';
```

Replace the return object with:

```typescript
return {
  posts: {
    list: (query?: ListQuery) =>
      request<ListResult<Post>>(`/api/posts${buildSearchParams(query)}`),
    bySlug: async (slug: string) => {
      const result = await request<ListResult<Post>>(
        `/api/posts${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
      );
      return result.docs[0] ?? null;
    },
    byId: (id: string) =>
      request<Post>(`/api/posts/${encodeURIComponent(id)}`),
  },

  newsletters: {
    list: (query?: ListQuery) =>
      request<ListResult<Newsletter>>(`/api/newsletters${buildSearchParams(query)}`),
    bySlug: async (slug: string) => {
      const result = await request<ListResult<Newsletter>>(
        `/api/newsletters${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
      );
      return result.docs[0] ?? null;
    },
    byId: (id: string) =>
      request<Newsletter>(`/api/newsletters/${encodeURIComponent(id)}`),
  },

  caseStudies: {
    list: (query?: ListQuery) =>
      request<ListResult<CaseStudy>>(`/api/case-studies${buildSearchParams(query)}`),
    bySlug: async (slug: string) => {
      const result = await request<ListResult<CaseStudy>>(
        `/api/case-studies${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
      );
      return result.docs[0] ?? null;
    },
    byId: (id: string) =>
      request<CaseStudy>(`/api/case-studies/${encodeURIComponent(id)}`),
  },

  docs: {
    list: (query?: ListQuery) =>
      request<ListResult<Doc>>(`/api/docs${buildSearchParams(query)}`),
    bySlug: async (slug: string) => {
      const result = await request<ListResult<Doc>>(
        `/api/docs${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
      );
      return result.docs[0] ?? null;
    },
    byId: (id: string) =>
      request<Doc>(`/api/docs/${encodeURIComponent(id)}`),
  },

  snippets: {
    list: (query?: ListQuery) =>
      request<ListResult<Snippet>>(`/api/snippets${buildSearchParams(query)}`),
    bySlug: async (slug: string) => {
      const result = await request<ListResult<Snippet>>(
        `/api/snippets${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
      );
      return result.docs[0] ?? null;
    },
    byId: (id: string) =>
      request<Snippet>(`/api/snippets/${encodeURIComponent(id)}`),
  },

  pages: {
    list: (query?: ListQuery) =>
      request<ListResult<Page>>(`/api/pages${buildSearchParams(query)}`),
    bySlug: async (slug: string) => {
      const result = await request<ListResult<Page>>(
        `/api/pages${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
      );
      return result.docs[0] ?? null;
    },
    byId: (id: string) =>
      request<Page>(`/api/pages/${encodeURIComponent(id)}`),
  },

  tags: {
    list: (query?: ListQuery) =>
      request<ListResult<unknown>>(`/api/tags${buildSearchParams(query)}`),
  },

  media: {
    list: (query?: ListQuery) =>
      request<ListResult<unknown>>(`/api/media${buildSearchParams(query)}`),
  },

  tenants: {
    list: (query?: ListQuery) =>
      request<ListResult<unknown>>(`/api/tenants${buildSearchParams(query)}`),
  },

  raw: <T>(path: string, init?: RequestInit) => request<T>(path, init),
};
```

- [ ] **Step 3: Update index.ts exports**

Add the new types to `packages/core/src/index.ts`:

```typescript
export { createPrismClient } from './client';
export type { PrismClient } from './client';
export type {
  CaseStudy,
  Doc,
  ListQuery,
  ListResult,
  Newsletter,
  Page,
  Post,
  PrismClientOptions,
  RetryOptions,
  Snippet,
} from './types';
export {
  PrismApiError,
  PrismAuthError,
  PrismError,
  PrismNetworkError,
} from './errors';
```

- [ ] **Step 4: Add SDK tests for new accessors**

Add to `packages/core/src/client.test.ts`:

```typescript
describe('Phase 2 resource accessors', () => {
  const mockDoc = { id: 'n1', slug: 'weekly-1', subject: 'Weekly', tenant: 't1' };

  it('lists newsletters', async () => {
    server.use(
      http.get('https://cms.test/api/newsletters', () =>
        HttpResponse.json({ docs: [mockDoc], totalDocs: 1, page: 1, totalPages: 1 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.newsletters.list();
    expect(result.docs).toHaveLength(1);
  });

  it('maps caseStudies to /api/case-studies URL', async () => {
    server.use(
      http.get('https://cms.test/api/case-studies', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.caseStudies.list();
    expect(result.docs).toHaveLength(0);
  });

  it('fetches docs by slug', async () => {
    const mockDocItem = { id: 'd1', slug: 'getting-started', title: 'Getting Started', tenant: 't1' };
    server.use(
      http.get('https://cms.test/api/docs', () =>
        HttpResponse.json({ docs: [mockDocItem], totalDocs: 1, page: 1, totalPages: 1 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const doc = await client.docs.bySlug('getting-started');
    expect(doc?.slug).toBe('getting-started');
  });

  it('lists snippets', async () => {
    server.use(
      http.get('https://cms.test/api/snippets', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.snippets.list();
    expect(result.docs).toHaveLength(0);
  });

  it('lists pages', async () => {
    server.use(
      http.get('https://cms.test/api/pages', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.pages.list();
    expect(result.docs).toHaveLength(0);
  });
});
```

- [ ] **Step 5: Run SDK tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/core test`

Expected: All tests PASS (original 5 + new 5 = 10 total).

- [ ] **Step 6: Commit**

```bash
git add packages/core/src/
git commit -m "feat(core): add SDK resource accessors for all 6 Phase 2 collections"
```

---

## Task 10: Mock Client + Fixtures (`@prism/test`)

**Files:**
- Modify: `packages/test/src/mock-client.ts`
- Modify: `packages/test/src/fixtures.ts`
- Modify: `packages/test/src/mock-client.test.ts`

### Context

Extend the mock client with all 6 new collection accessors and add realistic fixtures. Follows the same pattern as existing `posts`, `tags`, `media`, `tenants` mocks.

- [ ] **Step 1: Update fixtures.ts**

Add fixtures for all 6 new collections to `packages/test/src/fixtures.ts`:

```typescript
export const mockTenant = {
  id: 'tenant-1',
  slug: 'einstein-labs',
  name: 'Einstein Labs',
  domain: 'einsteinlabs.ai',
  brandColor: '#a78bfa',
  apiKey: 'prk_mock_einstein',
  agentApiKey: 'prag_mock_einstein',
  autoPublishPolicy: 'review_required' as const,
};

export const mockAuthor = {
  id: 'author-1',
  email: 'admin@example.com',
  name: 'Test Admin',
  role: 'admin' as const,
  isAiAgent: false,
};

export const mockPost = {
  id: 'post-1',
  title: 'Hello PRISM',
  slug: 'hello-prism',
  tenant: 'tenant-1',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  author: 'author-1',
  readingTime: 3,
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockTag = {
  id: 'tag-1',
  label: 'AI',
  slug: 'ai',
  color: '#a78bfa',
};

export const mockMedia = {
  id: 'media-1',
  filename: 'cover.webp',
  mimeType: 'image/webp',
  altText: 'Test cover',
  url: 'https://media.example.com/cover.webp',
};

export const mockNewsletter = {
  id: 'newsletter-1',
  subject: 'PRISM Weekly #1',
  slug: 'prism-weekly-1',
  tenant: 'tenant-1',
  preheader: 'This week in AI content',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockCaseStudy = {
  id: 'case-study-1',
  title: 'Einstein Labs Scales Content 10x',
  slug: 'einstein-labs-scales-content',
  tenant: 'tenant-1',
  client: 'Einstein Labs',
  industry: 'AI/ML',
  outcome: '10x content output with 50% less editorial time',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockDoc = {
  id: 'doc-1',
  title: 'Getting Started',
  slug: 'getting-started',
  tenant: 'tenant-1',
  section: 'Introduction',
  order: 0,
  versionTag: 'v1.0',
  _status: 'published' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockSnippet = {
  id: 'snippet-1',
  title: 'Create PRISM Client',
  slug: 'create-prism-client',
  tenant: 'tenant-1',
  language: 'typescript',
  code: "import { createPrismClient } from '@prism/core';",
  description: 'Initialize the PRISM SDK client.',
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};

export const mockPage = {
  id: 'page-1',
  title: 'About',
  slug: 'about',
  tenant: 'tenant-1',
  layout: [{ blockType: 'hero', heading: 'About Us' }],
  _status: 'published' as const,
  reviewStatus: 'approved' as const,
  publishedAt: '2026-05-04T12:00:00.000Z',
  createdAt: '2026-05-04T10:00:00.000Z',
  updatedAt: '2026-05-04T12:00:00.000Z',
};
```

- [ ] **Step 2: Update mock-client.ts**

Replace `packages/test/src/mock-client.ts` with:

```typescript
interface SeedData {
  posts?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  newsletters?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  caseStudies?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  docs?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  snippets?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  pages?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  tags?: Array<{ id: string; [k: string]: unknown }>;
  media?: Array<{ id: string; [k: string]: unknown }>;
  tenants?: Array<{ id: string; [k: string]: unknown }>;
}

const buildList = <T>(docs: T[]) => ({
  docs,
  totalDocs: docs.length,
  page: 1,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
});

function buildSlugCollection<T extends { id: string; slug: string }>(
  items: T[],
  prefix: string,
  incrementCount: (key: string) => void,
) {
  return {
    list: async () => {
      incrementCount(`${prefix}.list`);
      return buildList(items);
    },
    bySlug: async (slug: string) => {
      incrementCount(`${prefix}.bySlug`);
      return items.find((p) => p.slug === slug) ?? null;
    },
    byId: async (id: string) => {
      incrementCount(`${prefix}.byId`);
      const found = items.find((p) => p.id === id);
      if (!found) throw new Error(`Mock: ${prefix} id ${id} not found`);
      return found;
    },
  };
}

export const createMockPrismClient = (seed: SeedData = {}) => {
  const callCounts = new Map<string, number>();
  const incrementCount = (key: string) => {
    callCounts.set(key, (callCounts.get(key) ?? 0) + 1);
  };

  return {
    posts: buildSlugCollection(seed.posts ?? [], 'posts', incrementCount),
    newsletters: buildSlugCollection(seed.newsletters ?? [], 'newsletters', incrementCount),
    caseStudies: buildSlugCollection(seed.caseStudies ?? [], 'caseStudies', incrementCount),
    docs: buildSlugCollection(seed.docs ?? [], 'docs', incrementCount),
    snippets: buildSlugCollection(seed.snippets ?? [], 'snippets', incrementCount),
    pages: buildSlugCollection(seed.pages ?? [], 'pages', incrementCount),
    tags: {
      list: async () => {
        incrementCount('tags.list');
        return buildList(seed.tags ?? []);
      },
    },
    media: {
      list: async () => {
        incrementCount('media.list');
        return buildList(seed.media ?? []);
      },
    },
    tenants: {
      list: async () => {
        incrementCount('tenants.list');
        return buildList(seed.tenants ?? []);
      },
    },
    raw: async <T>() => {
      incrementCount('raw');
      return {} as T;
    },
    __callCount: (key: string) => callCounts.get(key) ?? 0,
    __resetCounts: () => callCounts.clear(),
  };
};

export type MockPrismClient = ReturnType<typeof createMockPrismClient>;
```

- [ ] **Step 3: Update mock client tests**

Add Phase 2 tests to `packages/test/src/mock-client.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import {
  mockCaseStudy,
  mockDoc,
  mockNewsletter,
  mockPage,
  mockPost,
  mockSnippet,
  mockTenant,
} from './fixtures';
import { createMockPrismClient } from './mock-client';

describe('createMockPrismClient', () => {
  it('returns seeded posts', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    const result = await client.posts.list();
    expect(result.docs).toHaveLength(1);
    expect(result.docs[0]?.slug).toBe(mockPost.slug);
  });

  it('looks up post by slug', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    const post = await client.posts.bySlug(mockPost.slug);
    expect(post).toEqual(mockPost);
  });

  it('returns null when slug not found', async () => {
    const client = createMockPrismClient({ posts: [] });
    expect(await client.posts.bySlug('missing')).toBeNull();
  });

  it('returns seeded tenants', async () => {
    const client = createMockPrismClient({ tenants: [mockTenant] });
    const result = await client.tenants.list();
    expect(result.docs).toHaveLength(1);
  });

  it('counts call invocations', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    await client.posts.list();
    await client.posts.list();
    await client.posts.bySlug(mockPost.slug);
    expect(client.__callCount('posts.list')).toBe(2);
    expect(client.__callCount('posts.bySlug')).toBe(1);
  });

  // Phase 2 collections
  it('returns seeded newsletters', async () => {
    const client = createMockPrismClient({ newsletters: [mockNewsletter] });
    const result = await client.newsletters.list();
    expect(result.docs).toHaveLength(1);
    const found = await client.newsletters.bySlug(mockNewsletter.slug);
    expect(found?.slug).toBe(mockNewsletter.slug);
  });

  it('returns seeded case studies', async () => {
    const client = createMockPrismClient({ caseStudies: [mockCaseStudy] });
    const result = await client.caseStudies.list();
    expect(result.docs).toHaveLength(1);
  });

  it('returns seeded docs', async () => {
    const client = createMockPrismClient({ docs: [mockDoc] });
    const found = await client.docs.bySlug(mockDoc.slug);
    expect(found?.slug).toBe(mockDoc.slug);
  });

  it('returns seeded snippets', async () => {
    const client = createMockPrismClient({ snippets: [mockSnippet] });
    const result = await client.snippets.list();
    expect(result.docs).toHaveLength(1);
  });

  it('returns seeded pages', async () => {
    const client = createMockPrismClient({ pages: [mockPage] });
    const found = await client.pages.bySlug(mockPage.slug);
    expect(found?.slug).toBe(mockPage.slug);
  });

  it('throws on byId miss for new collections', async () => {
    const client = createMockPrismClient({ newsletters: [] });
    await expect(client.newsletters.byId('missing')).rejects.toThrow('Mock: newsletters id missing not found');
  });
});
```

- [ ] **Step 4: Run mock client tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/test test`

Expected: All tests PASS (original 5 + new 7 = 12 total).

- [ ] **Step 5: Commit**

```bash
git add packages/test/src/
git commit -m "feat(test): extend mock client and fixtures for all Phase 2 collections"
```

---

## Task 11: Type Regeneration + Build Verification

**Files:**
- Regenerate: `apps/cms/src/payload-types.ts`
- Sync: `packages/types/src/index.ts`

### Context

After all collections are wired into Payload config, regenerate the TypeScript types from the live schema, sync them into `@prism/types`, and verify the full build pipeline.

This requires a running database — make sure Docker Compose is up first.

- [ ] **Step 1: Ensure Docker Postgres is running**

Run: `docker compose -f /Users/abhishek/prism/infra/docker/docker-compose.yml up -d`

Expected: Postgres container running on port 5433.

- [ ] **Step 2: Generate types from live Payload config**

Run: `cd /Users/abhishek/prism/apps/cms && pnpm generate:types`

Expected: `apps/cms/src/payload-types.ts` regenerated with all 10 collection types (Tenants, Authors, Tags, Media, Posts, Newsletters, CaseStudies, Docs, Snippets, Pages).

- [ ] **Step 3: Sync types to @prism/types**

Run: `cd /Users/abhishek/prism/packages/types && pnpm sync && pnpm build`

Expected: `packages/types/src/index.ts` updated with stripped types. Build produces `dist/`.

- [ ] **Step 4: Run full typecheck**

Run: `cd /Users/abhishek/prism && pnpm typecheck`

Expected: All packages pass.

- [ ] **Step 5: Run all tests**

Run: `cd /Users/abhishek/prism && pnpm test`

Expected: All tests pass across all packages.

- [ ] **Step 6: Build everything**

Run: `cd /Users/abhishek/prism && pnpm build`

Expected: CMS Next.js build + all SDK packages produce dist.

- [ ] **Step 7: Commit**

```bash
git add apps/cms/src/payload-types.ts packages/types/src/index.ts
git commit -m "chore: regenerate types for Phase 2 collections"
```

---

## Task 12: Documentation Update

**Files:**
- Modify: `docs/architecture.md`
- Modify: `README.md`

### Context

Update the architecture doc and README to reflect Phase 2 completion: 10 collections, publishing pipeline, webhooks.

- [ ] **Step 1: Update architecture.md**

Add to `docs/architecture.md`:

1. In the high-level diagram, add the 6 new collections to the CMS box.
2. Add a new section "## Data model (Phase 2 collections)" with brief descriptions of each of the 6 new collection types.
3. Add a "## Publishing Pipeline" section describing the draft → review → published state machine.
4. Add a "## Webhook Dispatcher" section describing the HMAC-signed publish webhook.

- [ ] **Step 2: Update README.md**

1. Update the Status section: Phase 2 is now complete.
2. Update the Repository layout to mention the new files.
3. Add the new collections to the Packages table.
4. Update the "Consuming PRISM" code example to show `prism.posts.bySlug()`.

- [ ] **Step 3: Commit**

```bash
git add docs/architecture.md README.md
git commit -m "docs: update architecture and README for Phase 2 completion"
```

---

## Summary

| Task | What it builds | Files created/modified | Tests |
|------|---------------|----------------------|-------|
| 1 | Shared field factories | 6 new files | 13 tests |
| 2 | Publishing hooks | 4 new files | 13 tests |
| 3 | Webhook dispatcher | 2 new files | 6 tests |
| 4 | Lexical editor + page blocks | 7 new files | 6 tests |
| 5 | Content collection builder | 2 new files | 9 tests |
| 6 | Posts + Newsletters + CaseStudies | 6 new files | 16 tests |
| 7 | Docs + Snippets + Pages | 6 new files | 14 tests |
| 8 | Wire into Payload + exports | 3 modified files | Typecheck |
| 9 | SDK updates | 3 modified files | 5 tests |
| 10 | Mock client + fixtures | 3 modified files | 7 tests |
| 11 | Type regeneration + build | 2 regenerated files | Full build |
| 12 | Documentation | 2 modified files | — |

**Total: ~89 new tests, 12 atomic commits, ~40 new files.**
