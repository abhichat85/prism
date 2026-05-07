# PRISM

Multi-tenant AI-native content operating system. Powers blog and content
operations across **Einstein Labs**, **Praxiom AI**, **Polaris**, and a personal
blog from a single Payload v3 CMS with a multi-agent AI pipeline.

## Status

✅ **Phase 1 — Foundation** (complete)
- Payload v3 + Next.js 15 admin app at `apps/cms`
- Marketing website at `apps/marketing` (Next.js 15, PULSE design system, deployed at prism.praxiomai.xyz)
- 4 base collections: Tenants · Authors · Tags · Media
- Multi-tenant access control with per-collection scoping
- API-key gated REST + GraphQL endpoints
- 3 SDK packages: `@prism/types`, `@prism/core`, `@prism/test`

✅ **Phase 2 — Content Collections** (complete)
- 6 content collections: Posts · Newsletters · Case Studies · Docs · Snippets · Pages
- 3-state publishing pipeline: draft → review → published
- HMAC-signed publish webhooks
- Rich text editor with code blocks, callouts, tables
- SDK extended with typed resource accessors for all collections

✅ **Phase 3 — AI Engine** (complete)
- 10-agent multi-layer pipeline (Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image; Repurposer; Translator)
- pgvector-backed semantic search and internal linking
- pg-boss job queue with daemon + Vercel-cron `tick` modes
- Strategy Agent surfaces ContentBrief suggestions from competitor analysis
- Generic analytics webhook + per-post performance tracking
- Multi-provider LLM routing (Anthropic, OpenAI, Ollama, Google, Mistral, any OpenAI-compatible)

## Repository layout

```
prism/
├── apps/
│   └── cms/                    # Payload v3 + Next.js 15 admin
├── packages/
│   ├── collections/            # Shared collection definitions (10 collections)
│   ├── core/                   # @prism/core — typed REST client (publishable)
│   ├── test/                   # @prism/test — mock client for downstream tests (publishable)
│   ├── types/                  # @prism/types — auto-generated types from Payload (publishable)
│   └── tsconfig/               # Shared TS configs
├── infra/
│   └── docker/                 # Local Postgres + pgvector (docker-compose)
└── scripts/
    └── setup-r2.sh             # One-shot R2 bucket + token automation
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker Desktop (for local Postgres)

### Local development

```bash
# 1. Start Postgres (pgvector/pg16 — port 5433)
docker compose -f infra/docker/docker-compose.yml up -d

# 2. Bootstrap env
cp .env.example .env.local
# generate a secret:  openssl rand -base64 32  → paste into PAYLOAD_SECRET

# 3. Install
pnpm install

# 4. Boot the CMS
cd apps/cms && pnpm dev
# Open http://localhost:3000/admin
```

First boot prompts for an admin user. After signup, promote to admin:

```bash
docker exec docker-postgres-1 psql -U prism -d prism \
  -c "update authors set role = 'admin' where email = '<your-email>';"
```

## Database

| Environment | Provider | Connection |
|-------------|----------|------------|
| Local dev   | Docker Compose (pgvector/pg16) | `postgresql://prism:prism@localhost:5433/prism` |
| Production  | [Neon free tier](https://neon.tech) | `postgresql://...?sslmode=require` |

Extensions auto-enabled on first container start: `vector`, `uuid-ossp`, `pg_trgm`.

## Workspace tasks

```bash
pnpm typecheck          # all packages — should always be green
pnpm test               # all unit tests (GraphQL integration auto-skips without dev server)
pnpm build              # build everything (sdk packages + cms next build)
pnpm lint               # biome check
```

Per-package: `pnpm --filter @prism/<name> <task>`.

## Packages

| Package | Description | Status |
|---------|-------------|--------|
| `@prism/cms`         | Admin app (Payload v3 + Next.js 15) | Internal |
| `@prism/collections` | Tenants, Authors, Tags, Media collection configs | Internal |
| `@prism/agents`      | Multi-agent AI engine, embeddings, queue, pipelines | Internal |
| `@prism/core`        | Framework-agnostic typed REST client | Publishable |
| `@prism/types`       | Auto-generated TS types from Payload schema | Publishable |
| `@prism/test`        | Mock client for downstream consumers | Publishable |
| `@prism/tsconfig`    | Shared TypeScript configs | Internal |

### Consuming PRISM from a frontend

```ts
import { createPrismClient } from '@prism/core';

const prism = createPrismClient({
  baseUrl: process.env.PRISM_BASE_URL!,
  apiKey: process.env.PRISM_API_KEY!,
  retry: { maxAttempts: 3, baseDelayMs: 200 },
});

// List published posts
const { docs: posts } = await prism.posts.list({ limit: 10, draft: false });

// Get a single post by slug
const post = await prism.posts.bySlug('hello-world');

// Browse case studies
const { docs: studies } = await prism.caseStudies.list({ limit: 5 });

// Errors
import { PrismAuthError, PrismApiError } from '@prism/core';
try {
  await prism.posts.list();
} catch (err) {
  if (err instanceof PrismAuthError) { /* invalid api key */ }
  if (err instanceof PrismApiError && err.status >= 500) { /* server side */ }
}
```

In tests, swap to the mock client (zero network):

```ts
import { createMockPrismClient } from '@prism/test';
import { mockPost } from '@prism/test/fixtures';

const prism = createMockPrismClient({ posts: [mockPost] });
```

## Type regeneration workflow

When you change a collection field, types must be re-synced for SDK consumers:

```bash
# 1. Sync the cms TypeScript types from the live config
cd apps/cms && pnpm generate:types

# 2. Sync into @prism/types
cd ../../packages/types && pnpm sync && pnpm build
```

## Deployment

The CMS deploys to Vercel from `apps/cms`. Production database: Neon free tier.

**Vercel project setup** (one-time, requires dashboard access):
1. Vercel Dashboard → `prism` project → Settings → General → **Root Directory** → `apps/cms`
2. Tick **"Include source files outside of the Root Directory in the Build Step"** (required for monorepo)
3. Set production DATABASE_URI to your Neon connection string in Settings → Environment Variables

Once configured, CI/CD is automatic via the GitHub integration on `main`.

## Architecture decisions

- **Postgres + pgvector** in dev (Docker) and prod (Neon free tier) — keeps embeddings storage homogeneous when Phase 3 lands.
- **Multi-tenant via plugin, not separate dbs** — schema-level scoping via `tenant` field; admins span tenants, others see only their assigned set.
- **R2 for media, not Postgres bytea** — cheaper, CDN-served, S3-compatible API works with the standard `@payloadcms/storage-s3` plugin.
- **Two API key types** (`prk_*` read, `prag_*` agent/write) — separate blast radius for marketing-site integrations vs. agent automations.
- **Framework-agnostic SDK** — Vite, Next.js, Convex sites all consume `@prism/core` the same way.

## License

MIT © Abhishek Chatterjee
