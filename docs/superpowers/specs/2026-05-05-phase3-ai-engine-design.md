# Phase 3 — Multi-Agent AI Engine Design

**Date:** 2026-05-05
**Status:** Approved (pending user spec review)
**Builds on:** Phase 1 (foundation), Phase 2 (content collections + publishing pipeline)

## Goal

Add a multi-agent AI content engine to PRISM. Ten specialized agents — orchestrated by a pg-boss job queue and routed through a multi-provider AI adapter layer — produce, optimize, repurpose, and translate content end-to-end. A strategy layer surfaces topic suggestions; a feedback loop incorporates published-post performance data.

## Non-Goals

- Building a custom LLM training pipeline. We use commercial / open-source LLMs via Vercel AI SDK only.
- Replacing human approval entirely. Strategy Agent surfaces suggestions; humans approve before pipelines run. Once approved, `autoPublishPolicy` (Phase 2) governs whether the result auto-publishes.
- Browser-side agent execution. All agents run server-side in the CMS.
- Building analytics ourselves. We accept analytics data via webhook from any tool the tenant uses.

## Architecture

### High-level

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PRISM CMS  (apps/cms)                             │
│                                                                      │
│  New Collections: ContentBriefs · AgentJobs · ContentPerformance    │
│  New API Routes:  /api/agents/*  ·  /api/analytics-webhook           │
│  Admin UI:        AI Suggestions tab · job progress · trigger btns   │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │              @prism/agents  (new workspace package)         │    │
│  │                                                              │    │
│  │  providers/   embeddings/   queue/   agents/                 │    │
│  │  (Vercel AI   (pgvector     (pg-boss (10 agent              │    │
│  │   SDK multi-   index +       runner)  modules)              │    │
│  │   provider)    search)                                       │    │
│  │                                                              │    │
│  │  pipelines/                  strategy/                       │    │
│  │  (content/repurpose/         (daily scan + brief             │    │
│  │   translate orchestration)    generator)                     │    │
│  └─────────────────────────────────────────────────────────────┘    │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                 ▼
        Postgres 16      Cloudflare R2     AI Providers
        + pgvector       (generated         Anthropic · OpenAI ·
        (embeddings,      images via         Ollama · Google ·
         pg-boss jobs)    Image Agent)       Mistral · custom OpenAI-compat
```

### Package layout

```
packages/agents/
  src/
    providers/             # Multi-provider abstraction (Vercel AI SDK)
      index.ts             # createProvider(config) + getModelForAgent()
      anthropic.ts         # Anthropic adapter
      openai.ts            # OpenAI adapter (incl. DALL-E 3 for image)
      ollama.ts            # Ollama / local model adapter
      google.ts            # Google Gemini adapter
      mistral.ts           # Mistral adapter
      types.ts             # AgentModelConfig, AgentConfigMap, AgentName
      resolve.ts           # Per-tenant override → env var → hardcoded fallback
    embeddings/
      generate.ts          # generateEmbedding(text) → float[]
      index-document.ts    # indexDocument(doc, collection, tenantId)
      search.ts            # semanticSearch(query, tenantId, limit)
      sql.ts               # Raw SQL helpers (pgvector ops)
    queue/
      client.ts            # createQueueClient() — pg-boss instance
      jobs.ts              # Job type registry + payload schemas
      worker.ts            # startWorker() — registers all handlers
      schedules.ts         # Daily strategy-scan per tenant
    agents/
      base.ts              # Agent interface + helpers
      research.ts
      writer.ts
      editor.ts
      fact-check.ts
      brand-voice.ts
      seo.ts
      headline.ts
      image.ts
      repurposer.ts
      translator.ts
    pipelines/
      content-pipeline.ts    # Research → Writer → Editor → Brand Voice
                             # → Fact-Check → SEO → Headline → Image
      repurpose-pipeline.ts  # Post → LinkedIn + Twitter + Newsletter draft
      translate-pipeline.ts  # Post → sibling docs in target languages
    strategy/
      strategy-agent.ts    # Daily scan: competitor URLs → gap detection
      brief-generator.ts   # Creates ContentBrief from gap + scoring data
    types.ts               # Public types
    index.ts               # Package barrel
```

The package exports four surfaces:
- `startWorker(payload)` — bootstraps pg-boss, registers all job handlers, called from a CMS startup hook
- `triggerContentPipeline({ briefId, payload })` — queues a content pipeline run
- `triggerRepurposePipeline({ postId, payload })` and `triggerTranslatePipeline({ postId, languages?, payload })`
- `indexDocument(doc, collection, tenantId)` — used by the existing publish webhook

### Workspace integration

`apps/cms` adds `@prism/agents: workspace:*` as a dependency. The package is bundled with the CMS (no separate deploy). Routes in `apps/cms/src/app/api/agents/*` are thin handlers that call the package's exported functions.

## Data model

### ContentBriefs

Where every pipeline run starts. Created by humans in the admin UI or by the Strategy Agent.

```
slug: 'content-briefs'  |  tenant-scoped  |  versioned (drafts: true, max 25)
─────────────────────────────────────────────────────────────────────────
title              text, required                — internal label
topic              textarea, required            — what to write about
targetCollection   select, required              — posts | newsletters | case-studies | docs
keywords           array of text                 — SEO targets
targetAudience     text                          — e.g. "B2B SaaS engineers"
tone               select                        — professional | conversational | technical | storytelling
outline            richText                      — optional structure hint
status             select, default 'suggested'   — suggested | approved | dismissed |
                                                   in_progress | completed | failed
source             select, readOnly              — manual | strategy_agent
agentJob           relationship → agent-jobs     — populated when pipeline starts
performanceContext json (readOnly)               — strategy-agent attaches gap score, competitor refs
tenant             auto-injected by multi-tenant plugin
```

Access:
- Read: tenant-scoped (read scope)
- Create: editor or above (manual briefs); strategy-agent uses `prag_*` key
- Update: editor or above
- Delete: admin only

### AgentJobs

Audit trail for every pipeline run.

```
slug: 'agent-jobs'  |  tenant-scoped  |  no versioning
──────────────────────────────────────────────────────────────────────
contentBrief       relationship → content-briefs  — null for repurpose/translate jobs
sourcePost         relationship → posts           — set for repurpose/translate jobs
pipeline           select, required               — content | repurpose | translate
status             select, required, default 'queued'
                                                  — queued | running | completed |
                                                    failed | cancelled
steps              array
                     agent          text          — e.g. "writer", "seo"
                     status         select        — pending | running | done | failed | skipped
                     startedAt      date
                     completedAt    date
                     outputPreview  textarea      — first 500 chars of agent output
                     error          textarea
                     model          text          — provider/model recorded for audit
                     tokensIn       number
                     tokensOut      number
resultId           text, readOnly                  — Payload doc ID of created result
resultCollection   text, readOnly                  — e.g. "posts", "newsletters"
tenant             auto-injected
startedAt          date, readOnly
completedAt        date, readOnly
errorMessage       textarea, readOnly
```

Access:
- Read: tenant-scoped
- Create / update: agent code only (uses `prag_*` agentApiKey via Payload local API)
- Delete: admin only

### ContentPerformance

Analytics data received from external tools.

```
slug: 'content-performance'  |  tenant-scoped  |  no versioning
───────────────────────────────────────────────────────────────────────
post               relationship → posts, required
source             text, required          — analytics tool name (free-text)
pageViews          number
uniqueVisitors     number
avgTimeOnPage      number                  — seconds
bounceRate         number                  — 0–100
conversions        number
measuredAt         date, required
tenant             auto-injected
```

Unique constraint: `(post, source, measuredAt)` to allow upserts from repeated webhook calls.

### Tenants — new fields

Add to existing collection (no breaking change):

```
translationLanguages   array of text           — ISO 639-1 codes, e.g. ["es","fr","de","ja"]
                                                 Translator agent uses these per tenant.

agentConfig            json (code editor)       — per-tenant model overrides
                                                 Schema: AgentConfigMap (see below)
                                                 Empty / null → falls back to env vars
                                                 → falls back to hardcoded defaults

dailyStrategyScan      checkbox, default false  — opt-in to daily strategy scans
strategyScanCron       text, default '0 6 * * *'  — cron expression (per-tenant override)
```

### `content_embeddings` (custom table — not a Payload collection)

pgvector storage lives outside Payload's schema management. We add a Payload migration that runs raw SQL.

```sql
CREATE TABLE content_embeddings (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_id       text NOT NULL,
  collection   text NOT NULL,
  tenant_id    text NOT NULL,
  content      text NOT NULL,            -- the chunk that was embedded
  embedding    vector(1536) NOT NULL,    -- OpenAI text-embedding-3-small dim
  indexed_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (doc_id, collection)
);

CREATE INDEX content_embeddings_tenant_idx ON content_embeddings (tenant_id);
CREATE INDEX content_embeddings_hnsw_idx ON content_embeddings
  USING hnsw (embedding vector_cosine_ops);
```

**Embedding strategy:** one row per published document. Body chunked at 1500 token boundaries — for now we embed only the first chunk (title + leading paragraphs) since most queries find the relevant doc by topic, not deep passage. Multi-chunk indexing is a Phase 4 optimisation.

## Provider adapter layer

### Interface

```typescript
// packages/agents/src/providers/types.ts

export type AgentName =
  | 'research' | 'writer' | 'editor' | 'factCheck' | 'brandVoice'
  | 'seo' | 'headline' | 'image' | 'repurposer' | 'translator';

export interface AgentModelConfig {
  provider: 'anthropic' | 'openai' | 'ollama' | 'google' | 'mistral' | string;
  model: string;
  baseURL?: string;     // for Ollama / OpenAI-compatible endpoints
  apiKey?: string;      // override the default env var key
  maxTokens?: number;
  temperature?: number;
}

export type AgentConfigMap = Partial<Record<AgentName, AgentModelConfig>>;
```

### Resolution order

```typescript
// packages/agents/src/providers/resolve.ts

export function resolveAgentConfig(
  agent: AgentName,
  tenantConfig: AgentConfigMap | null | undefined,
): AgentModelConfig {
  // 1. Per-tenant override
  if (tenantConfig?.[agent]) return tenantConfig[agent]!;

  // 2. Environment variables
  const envProvider = process.env[`AGENT_${envKey(agent)}_PROVIDER`];
  const envModel    = process.env[`AGENT_${envKey(agent)}_MODEL`];
  if (envProvider && envModel) {
    return {
      provider: envProvider,
      model: envModel,
      baseURL: process.env[`AGENT_${envKey(agent)}_BASE_URL`],
      apiKey:  process.env[`AGENT_${envKey(agent)}_API_KEY`],
    };
  }

  // 3. Hardcoded fallback
  return HARDCODED_DEFAULTS[agent];
}
```

`envKey('factCheck')` → `'FACTCHECK'`. Pattern: `AGENT_<NAME>_PROVIDER`, `AGENT_<NAME>_MODEL`, `AGENT_<NAME>_BASE_URL`, `AGENT_<NAME>_API_KEY`.

### Provider factory

```typescript
// packages/agents/src/providers/index.ts

export function getModelForAgent(
  agent: AgentName,
  tenantConfig: AgentConfigMap | null | undefined,
): LanguageModel {  // Vercel AI SDK type
  const config = resolveAgentConfig(agent, tenantConfig);
  switch (config.provider) {
    case 'anthropic': return createAnthropic({ apiKey: config.apiKey })(config.model);
    case 'openai':    return createOpenAI({ apiKey: config.apiKey, baseURL: config.baseURL })(config.model);
    case 'ollama':    return createOllama({ baseURL: config.baseURL })(config.model);
    case 'google':    return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.model);
    case 'mistral':   return createMistral({ apiKey: config.apiKey })(config.model);
    default:
      // Fallback: treat as OpenAI-compatible endpoint (Groq, Together, Fireworks, vLLM, …)
      return createOpenAI({ apiKey: config.apiKey, baseURL: config.baseURL })(config.model);
  }
}
```

### Hardcoded defaults (subject to env var overrides)

```typescript
const HARDCODED_DEFAULTS: Record<AgentName, AgentModelConfig> = {
  research:   { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  writer:     { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  editor:     { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  factCheck:  { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  brandVoice: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  seo:        { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  headline:   { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  image:      { provider: 'openai',    model: 'dall-e-3'          },
  repurposer: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  translator: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
};
```

These are sensible starting defaults — every one is overridable per-tenant or per-deployment.

## Embedding pipeline

### Trigger

Add to the existing `webhook-dispatcher` afterChange hook (Phase 2). When `_status` transitions to `published`:

```typescript
// In addition to firing the publish webhook:
await queueClient.send('embed-document', {
  docId: doc.id,
  collection: collectionSlug,
  tenantId: extractTenantId(doc.tenant),
});
```

The embedding worker handles the actual generation:

```typescript
// packages/agents/src/queue/jobs.ts handler
boss.work('embed-document', async (job) => {
  const { docId, collection, tenantId } = job.data;
  const doc = await payload.findByID({ collection, id: docId, depth: 0 });
  const text = extractTextFromLexical(doc.body);
  const titleText = doc.title || doc.subject || '';
  const content = `${titleText}\n\n${text.slice(0, 6000)}`; // first ~1500 tokens

  const embedding = await generateEmbedding(content);
  await indexDocument({ docId, collection, tenantId, content, embedding });
});
```

### Generate

```typescript
// packages/agents/src/embeddings/generate.ts
import { embed } from 'ai';
import { openai } from '@ai-sdk/openai';

export async function generateEmbedding(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: openai.embedding('text-embedding-3-small'),
    value: text,
  });
  return embedding;
}
```

The embedding model is also configurable via env (`EMBEDDING_PROVIDER`, `EMBEDDING_MODEL`) — the default is `text-embedding-3-small`. Switching to `nomic-embed-text` via Ollama is one config change.

### Search

```typescript
// packages/agents/src/embeddings/search.ts
export async function semanticSearch(
  query: string,
  tenantId: string,
  limit = 5,
): Promise<Array<{ docId: string; collection: string; score: number; content: string }>> {
  const queryEmbedding = await generateEmbedding(query);
  const sql = `
    SELECT doc_id, collection, 1 - (embedding <=> $1::vector) AS score, content
    FROM content_embeddings
    WHERE tenant_id = $2
    ORDER BY embedding <=> $1::vector
    LIMIT $3
  `;
  const result = await payload.db.pool.query(sql, [
    `[${queryEmbedding.join(',')}]`,
    tenantId,
    limit,
  ]);
  return result.rows.map(r => ({
    docId: r.doc_id, collection: r.collection,
    score: r.score, content: r.content,
  }));
}
```

Tenant-scoped — no cross-tenant leakage. Uses cosine distance (`<=>`).

## Job queue (pg-boss)

### Why pg-boss

- Uses existing Postgres — works on Neon free tier
- Persistent jobs across restarts and serverless invocations
- Built-in retries, dead-letter queue, scheduling, concurrency control
- No external service to manage
- Boots via `payload.onInit` hook so the worker starts when CMS starts

### Job types

```typescript
// packages/agents/src/queue/jobs.ts

export const JOB_TYPES = {
  CONTENT_PIPELINE:   'content-pipeline',    // payload: { jobId }
  REPURPOSE_PIPELINE: 'repurpose-pipeline',  // payload: { jobId }
  TRANSLATE_PIPELINE: 'translate-pipeline',  // payload: { jobId }
  EMBED_DOCUMENT:     'embed-document',      // payload: { docId, collection, tenantId }
  STRATEGY_SCAN:      'strategy-scan',       // payload: { tenantId }
} as const;
```

A pipeline job fans out work internally — the agent loop runs sequentially within the single job. Each agent call is wrapped in a step: try/catch, write progress to `AgentJobs.steps[]`, fail the job on un-retryable error.

### Retries

- pg-boss default retry: 3 attempts with exponential backoff
- Per-step retries within a pipeline are NOT done — if Writer fails after 3 attempts, the whole AgentJob fails. The user can re-trigger from the admin UI; resumable steps are a Phase 4 enhancement.

### Concurrency

- Default: 2 pipelines per worker per tenant. Configurable via `AGENT_PIPELINE_CONCURRENCY` env.
- `embed-document`: 5 concurrent (lightweight)
- `strategy-scan`: 1 per tenant (heavy)

### Worker lifecycle

pg-boss is a long-poll daemon by default — that's a poor fit for Vercel's serverless functions. We support **two run modes**, selected via env var, with the same package code:

**Mode A — `AGENT_WORKER_MODE=daemon`** (local dev, dedicated worker host)

```typescript
// apps/cms/src/payload.config.ts (excerpt)
import { startWorker } from '@prism/agents';

export default buildConfig({
  // ... existing config
  onInit: async (payload) => {
    if (process.env.AGENT_WORKER_MODE === 'daemon') {
      await startWorker(payload);  // long-poll, processes jobs in real time
    }
  },
});
```

Used in `pnpm dev` (worker stays alive with the dev server) and on a dedicated worker host (Render / Railway / Fly.io running `pnpm worker`).

**Mode B — `AGENT_WORKER_MODE=tick`** (Vercel-friendly default)

A new route `POST /api/agents/tick` calls `boss.fetch(jobName, { batchSize: N })` and processes up to N jobs synchronously, then returns. A Vercel Cron Job hits this every minute:

```json
// apps/cms/vercel.json
{ "crons": [{ "path": "/api/agents/tick", "schedule": "* * * * *" }] }
```

Trade-off: up to 60s lag on job pickup, capped throughput per tick. Acceptable for content pipelines (jobs are minutes-long anyway). The same route is callable from a worker host, GitHub Actions, or any cron source — not Vercel-locked.

For embedding jobs we want lower latency. The embedding handler also runs **inline** when `AGENT_WORKER_MODE=tick` — the publish afterChange hook awaits the embed instead of queueing it. Slight cost: publish takes ~1s longer, but no 60s lag.

## The 10 agents

Every agent implements:

```typescript
// packages/agents/src/agents/base.ts
export interface Agent<Input, Output> {
  name: AgentName;
  run(input: Input, ctx: AgentContext): Promise<AgentResult<Output>>;
}

export interface AgentContext {
  tenantId: string;
  tenantConfig: AgentConfigMap | null;
  payload: Payload;            // Payload local API
  jobId: string;               // For step logging
}

export interface AgentResult<Output> {
  output: Output;
  preview: string;             // First 500 chars for AgentJob.steps
  tokensIn: number;
  tokensOut: number;
  model: string;               // 'anthropic/claude-sonnet-4-6'
}
```

### 1. Research Agent

**Input:** `{ brief: ContentBrief }`
**Output:** `{ findings: ResearchPoint[], sources: string[], summary: string }`

Uses the LLM with web search tool (Anthropic web search, OpenAI Responses API web search, or a custom `serper.dev` adapter when using providers without native web search). Returns 5–10 structured findings with citations. Findings are passed to Writer and Fact-Check.

### 2. Writer Agent

**Input:** `{ brief, research }`
**Output:** `{ body: LexicalState, excerpt: string }`

Writes the first draft as Lexical-compatible JSON (the same format Posts already store). Uses the brief outline if provided. Honours target word count from `tone` ("storytelling" longer, "professional" shorter).

### 3. Editor Agent

**Input:** `{ body }`
**Output:** `{ body, changes: string[] }`

Receives current Lexical state; returns improved Lexical state plus a bullet list of changes. Looks for: redundancy, weak transitions, passive voice, jargon. Logged in `AgentJob.steps[].outputPreview`.

### 4. Brand Voice Agent

**Input:** `{ body, brandVoice: LexicalState }` — tenant's `brandVoice` field
**Output:** `{ body }`

Reads the brand voice rubric (Phase 1 field on Tenants). Adjusts vocabulary, sentence rhythm, persona to match. Outputs revised body.

### 5. Fact-Check Agent

**Input:** `{ body, research }`
**Output:** `{ body, flags: FactFlag[] }`

Cross-references claims against the Research findings. Inline flags any claim that lacks support. Does NOT remove unsupported claims (preserves human review). Writes flags to `AgentJob.steps[].outputPreview` so editors see them in the admin UI.

### 6. SEO Agent

**Input:** `{ body, keywords, tenantId }`
**Output:** `{ body, seoTitle, seoDescription, slug, internalLinks }`

- Optimises H2 / H3 headings to include keywords naturally
- Generates `seoTitle` (max 70 chars) and `seoDescription` (max 160 chars) — Phase 2 SEO group
- Suggests a `slug` (delegates final write to the document creation step)
- Calls `semanticSearch(topic, tenantId, 5)` → picks 3 most relevant published docs → weaves them into the body as inline links

### 7. Headline Agent

**Input:** `{ body, keywords }`
**Output:** `{ title, alternatives: string[], scoreBreakdown: object }`

Generates 5 variants in different styles: curiosity, data-led, how-to, question, bold claim. Self-scores each on click-worthiness + keyword density + length. Picks the winner; alternatives are surfaced in the AgentJob step so editors can swap if desired.

### 8. Image Agent

**Input:** `{ topic, body, imageStylePrompt }` — tenant's `imageStylePrompt` field
**Output:** `{ mediaId: string }` — Payload Media doc ID

- Builds the image prompt: `"<topic summary>. Style: <imageStylePrompt>"`
- Calls DALL-E 3 (default) or configured provider's image API
- Downloads the result, uploads via Payload's local API to the Media collection (creates a Media doc with R2 storage)
- Sets `aiGenerated: true`, `prompt` and `model` (existing Phase 1 fields on Media)
- Returns the Media doc ID; the pipeline sets it as `featuredImage` on the result document

### 9. Repurposer Agent

**Input:** `{ post: Post }`
**Output:** `{ linkedinPost: string, twitterThread: string[], newsletterDraft: NewsletterFields }`

Three outputs in one call (or three sub-calls):
- LinkedIn post: 1200–1500 chars, hook → 3 insights → CTA
- Twitter/X thread: 10 numbered tweets, 280 chars each
- Newsletter draft: pre-fills `subject`, `preheader`, `body` (Lexical) for the existing Newsletters collection

Pipeline writes outputs as Markdown comments inside a draft `Newsletters` doc + saves the LinkedIn / Twitter outputs to the AgentJob step (no separate collection — adding a `Distributions` collection is Phase 4).

### 10. Translator Agent

**Input:** `{ post, targetLanguage }`
**Output:** `{ translated: { title, body, excerpt, seoTitle, seoDescription } }`

Translates structured fields independently to preserve formatting. Pipeline calls translator once per language in `tenant.translationLanguages`, creates a sibling Post doc with `slug: <originalSlug>-<lang>`, sets `tags` to include the original post for cross-reference (Phase 4 may add a proper `locale` field + relationship).

## Pipelines

### Content Pipeline

```
ContentBrief (status: approved)
       │
       ▼
content-pipeline job queued
       │
       ▼
1. Update brief.status = 'in_progress', create AgentJob (status: 'running')
2. Research Agent      → research report
3. Writer Agent        → draft body
4. Editor Agent        → cleaned body
5. Brand Voice Agent   → on-voice body
6. Fact-Check Agent    → annotated body + flags
7. SEO Agent           → optimized body + seo fields + internal links
8. Headline Agent      → final title + alternatives
9. Image Agent         → featured image media ID
10. Create document in target collection:
       - title, body, excerpt, slug, seoTitle, seoDescription
       - featuredImage = mediaId
       - author = tenant's primary AI Agent author (one Author per tenant
         with isAiAgent: true, created on-demand)
       - reviewStatus = 'in_review' (or 'approved' if autoPublishPolicy = 'auto_publish')
       - _status = 'draft' (or 'published' if auto-publish)
11. Update AgentJob: resultId, resultCollection, status='completed', completedAt
12. Update brief: status='completed', agentJob populated
```

If any step fails: AgentJob.status = 'failed', errorMessage set, brief.status = 'failed'. The brief stays editable so the user can fix and re-trigger.

### Repurpose Pipeline

```
Post (status: published)
       │  (manual trigger via admin button)
       ▼
repurpose-pipeline job queued
       │
       ▼
1. Create AgentJob (pipeline='repurpose', sourcePost set)
2. Repurposer Agent runs once
3. Save outputs:
   - LinkedIn / Twitter outputs → AgentJob step output
   - Newsletter draft → create Newsletter doc (status='draft', reviewStatus='draft')
4. Complete AgentJob with resultId = newsletterId
```

### Translate Pipeline

```
Post (status: published)
       │  (manual trigger or auto on publish if tenant configured)
       ▼
translate-pipeline job queued
       │
       ▼
1. Create AgentJob (pipeline='translate', sourcePost set)
2. For each language in tenant.translationLanguages (or override list):
   - Translator Agent
   - Create sibling Post doc with translated fields
   - Slug: `<originalSlug>-<lang>`
   - Tag with original post ID for cross-reference
3. AgentJob.steps[] records each language translation
4. AgentJob.resultId = comma-separated list of created post IDs
```

## Strategy layer

### Daily scan (per tenant, opt-in)

Tenants with `dailyStrategyScan: true` get a scheduled `strategy-scan` job per `strategyScanCron` (defaults to 06:00 UTC daily).

```
strategy-scan job
       │
       ▼
1. Fetch tenant.competitorUrls (Phase 1 field)
2. For each URL:
   - Fetch HTML (10s timeout, gracefully skip on failure)
   - Extract <title>, <h1>, first <p> via cheerio
3. Call semanticSearch(extractedTopic, tenantId, 5) for each topic
4. If top result similarity < 0.55 → CONTENT GAP
5. Score gaps:
   gapScore = 0.5 × (1 - topSimilarity)
            + 0.3 × competitorFrequency
            + 0.2 × normalizedPerformanceProxy
   (performance proxy: average pageViews of recent posts on similar topics)
6. Take top 5 gaps
7. Brief Generator agent: turn each gap into a ContentBrief
   - title, topic, keywords (from competitor titles), targetAudience
     (inferred from tone), tone (matches recent high-performing posts),
     outline (3-5 H2 suggestions)
   - status: 'suggested'
   - source: 'strategy_agent'
   - performanceContext: { gapScore, similarity, sources: [competitorUrls] }
8. Create briefs in Payload via local API
```

The Brief Generator is the only "internal" sub-agent — not one of the 10 — and uses the same provider abstraction.

### Manual triggers

The `/api/agents/strategy/scan` route lets a user run the scan on demand (useful for debugging or after adding new competitor URLs).

### What appears in the admin

ContentBriefs collection list, default columns: `title · status · source · createdAt`. The list view filters on `status: 'suggested' AND source: 'strategy_agent'` for an "AI Suggestions" tab. Approve/Dismiss are simple status updates.

## Feedback loop

### Webhook receiver

```
POST /api/analytics-webhook
Headers:
  x-prism-api-key: prag_*       (existing agentApiKey middleware)
  x-prism-tenant: <slug>        (looks up tenant)

Body (any analytics tool):
{
  postId:         <id-or-slug>,    // required
  measuredAt:     <ISO date>,      // required
  source:         'plausible',     // optional, default 'unknown'
  pageViews:      number,
  uniqueVisitors: number,
  avgTimeOnPage:  number,
  bounceRate:     number,
  conversions:    number
}

Response: 200 { ok: true } or 400 { error }
```

Body validated with zod. The handler upserts a `ContentPerformance` row keyed on `(post, source, measuredAt)`.

### Strategy reads performance

When the Strategy Agent scores gaps, it queries:
```sql
SELECT AVG(page_views), AVG(conversions)
FROM content_performance
WHERE post_id IN (<ids of recent posts on similar topics>)
  AND tenant_id = $1
  AND measured_at > now() - interval '90 days'
```

Better-performing topics get higher gap scores → surfaced first as suggestions.

## API routes (added to apps/cms)

All agent routes live under `/api/agents/*`. Authentication via existing middleware:
- `prag_*` agentApiKey OR cookie-authenticated admin user

```
POST /api/agents/content/trigger
   Body: { briefId }
   → 202 { jobId } — content pipeline queued
   → 409 if brief.status !== 'approved'  (only approved briefs can run)

POST /api/agents/repurpose/trigger
   Body: { postId }
   → 202 { jobId } — repurpose pipeline queued

POST /api/agents/translate/trigger
   Body: { postId, languages? }   // languages overrides tenant default
   → 202 { jobId } — translate pipeline queued

GET  /api/agents/jobs/[id]
   → 200 { id, pipeline, status, steps, resultId, resultCollection, ... }
   → Used by admin UI for live progress polling

POST /api/agents/strategy/scan
   Body: { tenantId? }
   → 202 { jobId } — strategy scan queued

POST /api/analytics-webhook
   → 200 { ok: true }
```

All routes use Next.js Route Handlers (App Router). Validation via zod.

## Admin UI integration

Phase 3 leverages Payload's standard admin UI; we add custom UI components only where needed.

### ContentBriefs collection

Default views work out of the box. Add a custom field component on `status` that exposes "Run Pipeline" as a button when `status === 'approved'`. Minimal — a Payload [BeforeFields component](https://payloadcms.com/docs/admin/components#beforefields).

### AgentJobs progress view

Default list view shows all jobs; we add a custom Edit view that polls `GET /api/agents/jobs/[id]` every 3 seconds while `status === 'running'` and renders the `steps[]` as a vertical timeline. Plain React component using SWR.

### Posts list — Repurpose / Translate buttons

Custom row action buttons (Payload [list view actions](https://payloadcms.com/docs/admin/components#listcontrols)) — visible only when `_status === 'published'`. Click → POST to the trigger route → toast notification with `jobId`.

### Tenants admin — agentConfig editor

A custom JSON code editor field for `agentConfig` (Payload's built-in [code field](https://payloadcms.com/docs/fields/code) with `language: 'json'`). Standard validation: must parse as JSON, must conform to `AgentConfigMap` schema.

## Testing strategy

### Unit tests

- **Provider resolver** (`resolveAgentConfig`): all 3 fallback levels, env var name parsing, tenant override priority
- **Each agent**: mocked Vercel AI SDK call, verify input shaping + output parsing. Use `@ai-sdk/test` for deterministic mocks
- **Embedding text extraction**: from various Lexical states (with code blocks, callouts, embedded media) — verify clean plain-text output
- **Strategy gap scoring**: given fixed similarity scores, verify ranking output

### Integration tests

- **Content pipeline end-to-end**: with all 8 agents mocked, verify the AgentJob.steps[] timeline is correctly populated and a Post is created
- **pg-boss queue boot**: `startWorker(payload)` registers all 5 job handlers without throwing
- **Embedding round-trip**: index a doc, search for it, verify it appears in results (uses real Postgres + pgvector via Docker)
- **Webhook receiver**: valid auth, valid body → ContentPerformance row created. Invalid auth → 401. Invalid body → 400

### Smoke test (one per pipeline, manually triggered in CI on `main` only)

Behind a `RUN_AGENT_SMOKE=true` env flag:
- Real Anthropic key (small model, low maxTokens), real OpenAI key for image
- Run content pipeline with a fixed brief, assert a Post is created with non-empty body
- Cost cap: ~$0.50 per run; runs at most once per merge to main

### Test infra additions

- `@prism/test` mock client gains `agents` resource: triggerContentPipeline, triggerRepurpose, triggerTranslate, getJob — all mocked, consumers get realistic shapes for tests

## Migration & boot sequence

### One-time migrations

1. `pnpm payload migrate:create add-content-embeddings` — generated migration runs the raw SQL (CREATE TABLE + indices)
2. Payload generates schema for the 3 new collections + Tenants field changes via standard `payload generate:types`

### Worker boot

`startWorker(payload)` is called from `payload.onInit` — runs in dev (`pnpm dev`) and in Vercel cold starts.

### Backfill existing published content

A one-shot script `scripts/embed-existing-content.ts`:
- Iterates all published Posts, Newsletters, CaseStudies, Docs across all tenants
- Queues an `embed-document` job for each
- Run manually after deploying Phase 3

## Phasing within Phase 3

The implementation plan will sequence work to keep each step shippable and testable:

1. **Foundation** — `@prism/agents` package skeleton, provider adapter, embedding generate/search
2. **Queue** — pg-boss boot, worker lifecycle, base agent interface
3. **Embedding pipeline wiring** — afterChange hook integration, `content_embeddings` migration
4. **Collections** — ContentBriefs, AgentJobs, ContentPerformance + Tenants field updates
5. **Core 8 agents** — Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image
6. **Content pipeline** — orchestration + admin UI trigger button
7. **Repurposer + Repurpose pipeline**
8. **Translator + Translate pipeline**
9. **Strategy layer** — Strategy Agent + Brief Generator + scheduled job
10. **Feedback loop** — Analytics webhook + zod validation
11. **API routes + admin UI** — trigger buttons, progress view, agentConfig editor
12. **SDK + mock client updates** — `@prism/core` and `@prism/test`
13. **Documentation** — architecture.md and README.md update

The plan that follows this spec will turn each of those into concrete, TDD-style tasks.

## Risks & mitigations

| Risk | Mitigation |
|------|-----------|
| LLM API costs balloon during testing | Smoke tests run only on `main` merges, behind env flag, cost-capped per run. Defaults use Haiku where possible. |
| Web search quotas (Anthropic / OpenAI tier limits) | Research agent gracefully degrades — if web search fails, runs without it (still returns a useful research report from training data). |
| Vercel function timeouts on long pipelines | pg-boss runs the pipeline as a background job; the trigger route returns 202 immediately. The Vercel Function for the worker has 5min timeout (Pro) — pipelines target sub-3min by parallelizing where safe (e.g. headline + image can run concurrently). |
| pgvector index size on Neon free tier (0.5 GB) | One row per published doc. 1536 dims × 4 bytes = 6 KB per row. 100k posts ≈ 600 MB → fits. Beyond that, upgrade Neon or compress (text-embedding-3-small has dimension reduction support). |
| AI Agent author: who's the writer? | One Author record per tenant, role: `author`, `isAiAgent: true`, name: `<Tenant Name> AI Agent`. Created on demand. Audit logs show this clearly. |
| Auto-publish runs amok | Already gated by `autoPublishPolicy` (Phase 2). Default remains `review_required`. Per-tenant opt-in only. |
| Brand voice drift across many revisions | Brand Voice Agent runs late in the pipeline (after Editor). All output documents capture which model + version produced each step (in `AgentJob.steps[].model`) for audit. |

## Open questions for implementation phase

These are deliberately deferred — answers belong in the implementation plan, not the spec:

- Exact prompt templates for each agent (will iterate during implementation)
- Specific Lexical JSON shape the Writer outputs for tables / code blocks (test-drive)
- pg-boss table prefix to avoid colliding with future Payload tables (default `boss.`)
- Whether to add a `Distributions` collection for LinkedIn/Twitter outputs (deferred to Phase 4 unless needed)

## Out of scope for Phase 3

- Distribution agents (auto-posting to LinkedIn / Twitter) — outputs are stored, posting is manual
- Multi-chunk per-document embeddings (only first chunk indexed)
- Vector embeddings of competitor content (we scrape titles, embed titles, compare against our content)
- Custom fine-tuned models (any provider's models, but we don't train)
- A/B testing framework for headlines (Headline Agent picks the best; A/B is Phase 4+)
- A dedicated analytics dashboard inside the admin (we read performance, don't visualize it)
- Multi-locale Payload configuration (we create sibling docs; full Payload localization is Phase 4)
