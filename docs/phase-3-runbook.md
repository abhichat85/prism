# Phase 3 Runbook

Operational guide for the multi-agent AI engine.

## Environment variables

### Required

- `DATABASE_URI` — Postgres connection string (used by pg-boss)
- At least one provider key, depending on which agents you use:
  - `ANTHROPIC_API_KEY`
  - `OPENAI_API_KEY` (required for Image agent + default embeddings)
  - `GOOGLE_GENERATIVE_AI_API_KEY`
  - `MISTRAL_API_KEY`

### Worker mode

```
AGENT_WORKER_MODE=daemon       # local dev / dedicated worker host
AGENT_WORKER_MODE=tick         # Vercel + cron
AGENT_WORKER_MODE=disabled     # skip embed-document queueing entirely
```

### Concurrency

```
AGENT_PIPELINE_CONCURRENCY=2   # content/repurpose/translate workers
AGENT_EMBED_CONCURRENCY=5      # embed-document workers
AGENT_TICK_BATCH_SIZE=5        # max jobs per tick invocation
```

### Per-agent model override (global)

```
AGENT_WRITER_PROVIDER=openai
AGENT_WRITER_MODEL=gpt-4o
AGENT_RESEARCH_PROVIDER=ollama
AGENT_RESEARCH_MODEL=llama3
AGENT_RESEARCH_BASE_URL=http://localhost:11434/api
```

Pattern: `AGENT_<UPPERCASE-NAME>_(PROVIDER|MODEL|BASE_URL|API_KEY)`. Names: `RESEARCH`, `WRITER`, `EDITOR`, `FACTCHECK`, `BRANDVOICE`, `SEO`, `HEADLINE`, `IMAGE`, `REPURPOSER`, `TRANSLATOR`.

### Per-tenant override (highest priority)

In the admin UI → Tenants → `agentConfig` JSON field:

```json
{
  "writer":     { "provider": "openai",  "model": "gpt-4o" },
  "translator": { "provider": "google",  "model": "gemini-1.5-flash" },
  "image":      { "provider": "openai",  "model": "dall-e-3" }
}
```

### Embedding model

```
EMBEDDING_PROVIDER=openai      # default
EMBEDDING_MODEL=text-embedding-3-small  # default (1536 dim)
```

To switch to local Ollama:

```
EMBEDDING_PROVIDER=ollama
EMBEDDING_MODEL=nomic-embed-text
EMBEDDING_BASE_URL=http://localhost:11434/api
```

## Backfilling embeddings for existing content

After deploying Phase 3 to a tenant with pre-existing published content:

```bash
cd apps/cms
pnpm exec tsx ../../scripts/embed-existing-content.ts
```

(One-shot script enqueues an `embed-document` job per published post/newsletter/case-study/doc.)

## Troubleshooting

### Pipeline stuck in `running`

Check `agent-jobs` admin UI for the failing step's `error`. Common:
- LLM API key invalid → verify env vars
- Schema mismatch (e.g. tenant brandVoice empty) → Brand Voice agent handles this gracefully now
- pg-boss connection lost → restart the daemon worker

### Strategy scan creates no briefs

- Tenant has no `competitorUrls` set
- All scraped topics already have similar published content (similarity ≥ 0.55)
- Check `runStrategyScan` logs

### Analytics webhook returns 401

- The header `x-prism-api-key: prag_*` must match a tenant's `agentApiKey`
- The body must include `postId` (string or number) and `measuredAt` (ISO-8601 datetime)

## Cost monitoring

Each `agent-jobs.steps[].tokensIn` and `tokensOut` is recorded per agent call. Aggregate via:

```sql
SELECT
  steps.agent,
  SUM((step->>'tokensIn')::int)  AS total_in,
  SUM((step->>'tokensOut')::int) AS total_out
FROM agent_jobs aj,
  LATERAL jsonb_array_elements(aj.steps) step,
  LATERAL (SELECT step->>'agent' AS agent) steps
WHERE aj.created_at > now() - interval '7 days'
GROUP BY steps.agent;
```
