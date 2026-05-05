# PRISM Architecture (Phases 1–2)

A snapshot of the system as of Phase 2. Phase 3 will extend this; the
core pattern (Payload CMS as multi-tenant content store, framework-agnostic
SDK as the interface) will not change.

## High-level diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                       Consumer sites (any framework)              │
│  Einstein Labs (Next.js) · Praxiom (Vite) · Polaris · Personal   │
└─────────────────────────────┬────────────────────────────────────┘
                              │  @prism/core (typed REST client)
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                   PRISM CMS (Payload v3 + Next 15)                │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │ Admin UI (/admin) · REST (/api) · GraphQL (/api/graphql)    │ │
│  │ ──────────────────────────────────────────────────────────  │ │
│  │ Middleware: API key gate (prk_* read, prag_* write)         │ │
│  │ Multi-tenant plugin: scopes Tags + Media by tenant field    │ │
│  │ Collections: Tenants · Authors · Tags · Media · Posts ·          │ │
│  │              Newsletters · CaseStudies · Docs · Snippets · Pages │ │
│  │ Storage: Cloudflare R2 (media) · pgvector (embeddings)      │ │
│  └─────────────────────────────────────────────────────────────┘ │
└────────────────────┬─────────────────────────┬───────────────────┘
                     │                         │
              Postgres 16                Cloudflare R2
        (Neon prod / Docker dev)         (media storage)
```

## Data model (Phase 1 collections)

### Tenants

Sites managed by PRISM. Each tenant owns its content scope.

Notable fields:
- `slug`, `name`, `domain` — identity
- `brandColor`, `logo`, `brandVoice` (rich text), `imageStylePrompt` — branding/AI inputs
- `apiKey` (`prk_*`) and `agentApiKey` (`prag_*`) — auto-generated on create
- `webhookSecret` — auto-generated; used for HMAC signing of publish webhooks
- `competitorUrls`, `allowedOrigins` — operational lists
- `autoPublishPolicy` — `review_required` | `auto_publish` (governs Phase 3 agent behavior)

Access: public read; admin-only create/update/delete.

### Authors

Human authors and AI agent identities.

- Auth: 7-day token, 5-attempt lockout (10 min), `Lax` cookies, secure in prod
- Roles: `admin` | `editor` | `author` | `viewer`
- `tenants` relationship: which tenants this user is scoped to (admins skip the check)
- `isAiAgent` checkbox: distinguishes human vs agent identities for audit logs

Access: authenticated read; admin-only create/delete; admin-or-self update.

### Tags

Taxonomy. Tenant-scoped (the `tenant` field is auto-injected by the multi-tenant plugin) — global tags are tags with no tenant.

- `label`, `slug` (unique, indexed), `color`, `description`
- Access: public read (tenant-filtered); editor-or-above write within scope.

### Media

R2-backed assets. Image uploads are auto-converted to WebP at quality 85.

- Generated sizes: `thumbnail` 400×300, `card` 768×432, `feature` 1280×720, `og` 1200×630
- `altText` is **required** (accessibility)
- `aiGenerated` checkbox + conditional `prompt` and `model` fields for AI-generated images
- Storage: `prefix: 'media'` in the R2 bucket
- Access: public read (tenant-filtered); author-or-above write within scope.

## Data model (Phase 2 collections)

### Posts

Blog articles. Tenant-scoped, versioned, full publishing pipeline.

- `title`, `slug` (unique, indexed), `body` (Lexical rich text), `excerpt` (auto-generated from body)
- `author` (→ Authors), `tags` (→ Tags, hasMany), `featuredImage` (→ Media)
- `readingTime` (auto-calculated, 238 WPM), SEO fields group
- Publishing: `_status` (draft/published) + `reviewStatus` (draft/in_review/approved)

### Newsletters

Email newsletter content. Tenant-scoped, versioned.

- `subject` (used as admin title), `slug`, `preheader` (max 150), `body` (rich text)
- `author` (→ Authors), `tags` (→ Tags)
- `sentAt`, `recipientCount` — read-only, populated by email provider in Phase 4

### Case Studies

Client success stories. Tenant-scoped, versioned, full publishing pipeline.

- `title`, `slug`, `body`, `client`, `industry`, `outcome`
- `metrics` (array: label/value/unit), `testimonial` (group: quote/author/role/avatar)
- `relatedPosts` (→ Posts), `featuredImage` (→ Media), SEO fields

### Docs

Documentation pages. Tenant-scoped, versioned. Publishes directly (no review gate).

- `title`, `slug`, `body`, `section`, `order` (default 0), `versionTag`
- No `reviewStatus` field — uses Payload's built-in draft/published toggle only

### Snippets

Reusable code examples. Tenant-scoped, versioned.

- `title`, `slug`, `language` (select: 9 language options), `code` (code field)
- `description`, `tags` (→ Tags)

### Pages

Freeform layout pages. Tenant-scoped, versioned, full publishing pipeline.

- `title`, `slug` (path-style, allows `/`), SEO fields
- `layout` (blocks): Hero, Content Section, CTA, Features, FAQ

## Publishing pipeline

Content collections use a two-field publishing model:

| Field | Values | Purpose |
|-------|--------|---------|
| `_status` | `draft` · `published` | Payload's built-in versioning toggle |
| `reviewStatus` | `draft` · `in_review` · `approved` | Editorial gate before publish |

A `beforeChange` hook (`publish-gate`) blocks `_status: 'published'` unless `reviewStatus === 'approved'`. Exception: tenants with `autoPublishPolicy: 'auto_publish'` skip the review gate (Phase 3 agent fast-path).

Auto-computed fields on publish:
- `publishedAt` — set on first publish
- `readingTime` — word count ÷ 238, rounded up
- `excerpt` — first 160 characters of body text (if empty)

## Webhook dispatcher

An `afterChange` hook fires when `_status` transitions to `published`:

- Payload: `{ event, collection, doc, tenant }`
- Signed: `x-prism-signature` header (HMAC-SHA256 with tenant `webhookSecret`)
- Headers: `x-prism-event: <collection>.published`, `x-prism-delivery: <uuid>`
- Fire-and-forget: 10s timeout, catches errors, never blocks the response

## Phase 3 — Multi-Agent AI Engine

### `@prism/agents` package

A new workspace package owns the agent runtime, embeddings, queue, and orchestration:

- `providers/` — multi-provider LLM adapter (Anthropic, OpenAI, Ollama, Google, Mistral, OpenAI-compatible) via Vercel AI SDK
- `embeddings/` — pgvector index + cosine search powered by `text-embedding-3-small`
- `queue/` — pg-boss client, worker, and tick-mode runner with 5 job types
- `agents/` — 10 agent modules (Research, Writer, Editor, Brand Voice, Fact-Check, SEO, Headline, Image, Repurposer, Translator)
- `pipelines/` — Content (8 agents), Repurpose (1 agent), Translate (1 agent × N languages)
- `strategy/` — competitor scraping, gap scoring, brief generation

### New collections

- **ContentBriefs** — entry point for content pipelines (manual or strategy-suggested)
- **AgentJobs** — full audit trail with step-by-step telemetry (model, tokens in/out, output preview)
- **ContentPerformance** — analytics ingested via webhook, used by Strategy Agent for topic scoring

### Tenants — new fields

- `translationLanguages` — ISO 639-1 codes used by the Translator
- `agentConfig` — JSON code editor; per-tenant per-agent model overrides
- `dailyStrategyScan` + `strategyScanCron` — opt-in scheduled topic discovery

### Worker run modes

| Mode | Trigger | Latency | Use |
|------|---------|---------|-----|
| `daemon` | `payload.onInit` long-poll | real-time | local dev, dedicated worker host |
| `tick` | `/api/agents/tick` cron-driven | up to 60s | Vercel serverless |

Embedding jobs run inline in tick mode — publish gets +1s, no 60s delay on search index.

### Pipeline flow

```
ContentBrief approved
   → /api/agents/content/trigger
   → AgentJob created (status: queued)
   → pg-boss: 'content-pipeline'
   → Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image
   → Document created in target collection (review_required ⇒ in_review draft;
                                              auto_publish ⇒ approved + published)
   → afterChange hook: publish webhook + embed-document job
   → Optional: /api/agents/repurpose/trigger or /translate/trigger
```

### Multi-provider routing

Resolution order for every agent:
1. Per-tenant `agentConfig` JSON override
2. Environment variables (`AGENT_<NAME>_PROVIDER`, `AGENT_<NAME>_MODEL`, `_BASE_URL`, `_API_KEY`)
3. Hardcoded sensible defaults (Anthropic claude-haiku for most, claude-sonnet for Writer/Editor, OpenAI dall-e-3 for Image)

## Tenant scoping

Two access helpers in `@prism/collections/access/tenant-scoped`:

- **`tenantScopedRead`** — no user → public; admin → all; otherwise filter by `user.tenants`. User with zero tenants → no read.
- **`tenantScopedWrite`** — viewer → false; admin → all; otherwise restricted to `user.tenants`.

Both return Payload `Where` queries when applicable, so the underlying SQL adds `WHERE tenant IN (...)` automatically — no leak risk from forgotten manual filters.

## Authentication

### Admin (cookie-based)

Standard Payload auth on the `authors` collection. Sessions stored in
`prism-token` cookie. CSRF allowlist + `cookiePrefix: 'prism'`.

### Public API (key-based)

Next.js middleware (`apps/cms/src/middleware.ts`) gates `/api/<collection>`
routes. Two key types:

| Prefix | Purpose | Issued at |
|--------|---------|-----------|
| `prk_*` | Read-only consumer key | Tenant `apiKey` field (auto on create) |
| `prag_*` | Write/agent operations key | Tenant `agentApiKey` field (auto on create) |

Keys can be supplied as:
- `x-prism-api-key: <key>` (preferred)
- `Authorization: Bearer <key>` (OAuth-compatible fallback)

Cookie-authenticated requests skip the gate.

## Storage

- **Database**: Postgres 16 + pgvector
  - Local dev: Docker Compose, `pgvector/pgvector:pg16` on port 5433
  - Production: [Neon free tier](https://neon.tech) — 0.5 GB, pgvector supported, no card required
- **Media**: Cloudflare R2 via `@payloadcms/storage-s3` adapter
  - Forces path-style URLs (R2 quirk)
  - Configured even if R2 isn't enabled yet — placeholders survive boot

## SDK design

```
@prism/types ─── auto-generated from apps/cms/src/payload-types.ts
       ▲
       │  (workspace dep)
       │
@prism/core ──── createPrismClient({ baseUrl, apiKey, retry })
       ▲
       │  (workspace dep)
       │
@prism/test ──── createMockPrismClient({ posts, tags, … })  + fixtures
```

- **`@prism/types`**: Strips Payload's runtime imports + `declare module 'payload'` augmentation, leaves pure type definitions consumable by any TS project.
- **`@prism/core`**: Single `createPrismClient(options)` factory. Resource accessors mirror Payload's REST surface. Exponential backoff on 5xx/408/429, configurable. Errors form a hierarchy: `PrismError → PrismApiError → PrismAuthError`; `PrismError → PrismNetworkError`.
- **`@prism/test`**: Drop-in mock with the same shape, plus `__callCount(key)` assertions. Use in unit tests so consumers don't need MSW or fetch mocking.

All three target ESM-only, ES2022, with declarations.

## Module deduplication (the GraphQL footgun)

Payload v3 in monorepos requires `shamefully-hoist=true` in `.npmrc` PLUS
`serverExternalPackages: ['payload', 'graphql', '@payloadcms/graphql']` in
`next.config.mjs`. Without both, the GraphQL endpoint throws `Cannot use
GraphQLScalarType from another module or realm` because Next bundles graphql
twice — once for the route, once via Payload's plugin loader.

`pnpm.overrides` in root `package.json` also pins `payload@3.84.1`,
`@payloadcms/*@3.84.1`, and `graphql@16.13.2` so transitive deps don't drift.

## Build & deploy

- **Local**: `pnpm dev` (turbo runs all workspace dev tasks)
- **CI**: GitHub Actions runs install → biome check → typecheck → test → build with a Postgres 16 + pgvector service container
- **Vercel**: deploys `apps/cms` from the `main` branch. Root Directory must be set to `apps/cms` with the "include outside files" toggle enabled (one-time dashboard config).

## What's next

**Phase 3** (complete): 10-agent AI engine, pgvector embeddings, pg-boss queue, strategy layer, analytics webhook.

**Phase 4**: Distribution (auto-post to LinkedIn/Twitter), multi-chunk embeddings, A/B headline testing, dedicated analytics dashboard.
