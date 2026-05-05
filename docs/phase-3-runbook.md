# PRISM Operational Runbook

Operational guide for the multi-agent AI engine and platform services (Phases 3–6).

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

---

## Phase 4–6 Operations

### Email (Resend)

**Required env vars:**
- Tenant-level: `resendApiKey`, `fromEmail`, `fromName` (set in admin UI → Tenants)

**Send newsletter:**
```bash
curl -X POST https://your-cms.com/api/newsletters/<id>/send \
  -H "x-prism-api-key: prag_..."
```

**Bounce webhook:** Configure in Resend dashboard → Webhooks → point to `/api/email/webhook` (POST). Automatically marks subscribers as `bounced`.

**Unsubscribe:** Every email includes an HMAC-signed unsubscribe link (`/api/email/unsubscribe?token=...`). One-click flow, no auth required.

### TOTP 2FA

Enabled per-author via admin UI or API:
1. `POST /api/authors/totp/setup` — returns `secret`, `uri` (for QR code), `recoveryCodes`
2. `POST /api/authors/totp/verify` — verifies 6-digit code, enables TOTP
3. `POST /api/authors/totp/recovery` — emergency access with password + recovery code

Recovery codes are single-use, hashed at rest. Using recovery disables TOTP.

### Audit Events

Immutable audit trail at `/admin/collections/audit-events`. All content mutations are logged automatically with:
- Actor (human or AI agent)
- Collection, document ID, field-level diff
- IP address, user agent, timestamp

Cannot be edited or deleted (even by admins via API).

### Rate Limiting

In-memory sliding window applied per API key:
- `prk_*` (read): 100 requests/minute
- `prag_*` (agent): 30 requests/minute

Response headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
Exceeding returns HTTP 429 with `Retry-After` header.

For multi-instance deployments, swap the in-memory store for Redis/Upstash in `apps/cms/src/app/api/_lib/rate-limiter.ts`.

### Subdomain Routing

Set `PRISM_BASE_DOMAIN=your-app.com` to enable automatic tenant resolution:
- `einstein-labs.your-app.com` → resolves tenant slug `einstein-labs`
- Sets `x-prism-tenant-slug` header for downstream handlers
- Falls back to `x-prism-tenant` header for API consumers without subdomain

### Health Check

```bash
curl https://your-cms.com/api/health
# → { "status": "healthy", "checks": { "db": true, "cms": true }, "timestamp": "...", "version": "..." }
```

Returns 503 when degraded. Use for uptime monitoring / load balancer health probes.

### Distribution Agent

Auto-post to LinkedIn/Twitter after content is published:
1. Tenant sets `autoDistribute: true` and provides platform credentials in `agentConfig`
2. Publish triggers `post-distribution` pg-boss job
3. Agent generates platform-appropriate content and posts via API
4. Distribution record tracks `externalId`, `externalUrl`, and status

### Multi-Chunk Embeddings

Documents are split into 512-token chunks (128 overlap) before embedding. Search returns best-chunk-per-document (deduplicated).

To re-index existing content with multi-chunk:
```bash
cd apps/cms
pnpm exec tsx ../../scripts/embed-existing-content.ts
```

### Semantic Search API

```bash
curl "https://your-cms.com/api/search?q=machine+learning&limit=5" \
  -H "x-prism-api-key: prk_..."
```

Returns ranked results with similarity scores and document metadata.

### Consumer SDK Packages

| Package | Purpose | Install |
|---------|---------|---------|
| `@prism/next` | ISR helpers, static params, webhook revalidation | `pnpm add @prism/next` |
| `@prism/react` | SWR hooks (usePosts, useSearch, etc.) | `pnpm add @prism/react` |
| `@prism/mcp` | MCP server for AI tool integration | `pnpm add @prism/mcp` |

### MCP Server (Claude Desktop)

Add to Claude Desktop config (`~/.config/claude/mcp.json`):
```json
{
  "mcpServers": {
    "prism": {
      "command": "npx",
      "args": ["@prism/mcp"],
      "env": {
        "PRISM_BASE_URL": "https://your-cms.com",
        "PRISM_API_KEY": "prag_..."
      }
    }
  }
}
```

Available tools: `list_posts`, `get_post`, `search_content`, `list_tags`, `get_analytics`, `create_brief`.
