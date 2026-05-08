# PRISM Marketing Website Redesign — Design Spec

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the PRISM marketing website from a basic ~1,300-word landing page into a comprehensive ~16,300-word product marketing site that conveys the full power of PRISM's autonomous agentic content system.

**Architecture:** Rewrite all existing pages in-place and add 5 new pages (/agents, /customers, /content-teams, /developers, /enterprise). Retain the existing Next.js 15 + Tailwind v4 + PULSE design system infrastructure. Add reusable product UI mockup components, mobile navigation, blog body rendering, and enhanced scroll animations.

**Tech Stack:** Next.js 15 App Router, Tailwind CSS v4 (CSS-first @theme), React 19, Framer Motion (motion package), Lenis smooth scroll, @prism/core SDK, @prism/next ISR, Vitest + Testing Library, PULSE design tokens.

**Design Language:** Follow the Praxiom website pattern — bento-grid feature cards with embedded product UI mockups in macOS window frames, overline → bold headline → description → visualization structure, PULSE dark theme (near-black #0d0d15 canvas, Electric Indigo #4f46e5 accent, surface-depth cards, Geist 800 typography).

**Content Philosophy:** Zero fluff. Zero hallucinations. Every technical claim sourced from the actual PRISM codebase. Agent names, model assignments, input/output schemas, queue configs, embedding dimensions, chunk sizes — all real.

---

## Sitemap & Word Counts

| Route | Status | Words | Description |
|-------|--------|-------|-------------|
| `/` | Rewrite | ~3,500 | 16-section homepage with full narrative arc |
| `/agents` | New | ~2,500 | Deep-dive on all 10 agents + 3 autonomous systems |
| `/customers` | New | ~1,200 | 7 real projects using PRISM |
| `/content-teams` | New | ~1,500 | Persona page for content marketers and editors |
| `/developers` | New | ~2,000 | Persona page for engineers and technical leads |
| `/enterprise` | New | ~1,500 | Persona page for engineering/product leadership |
| `/features` | Rewrite | ~2,500 | 8 feature pillars with deep-dive sections |
| `/pricing` | Rewrite | ~800 | Comparison table, expanded FAQ, billing toggle |
| `/about` | Rewrite | ~800 | Origin story, philosophy, suite, timeline |
| `/blog` | Fix | — | Fix Lexical body rendering |
| `/case-studies` | Fix | — | Fix Lexical body rendering |
| `/contact` | Polish | — | Minor copy polish |
| `/legal/*` | Keep | — | Unchanged |
| **Total** | | **~16,300** | **12.5x the current site** |

---

## Social Proof Strategy

Two-pronged: dogfooding proof + capability proof.

### Dogfooding Proof
- "This website runs on PRISM" — live widget showing latest blog posts fetched via @prism/core
- Agent attribution on live content (which agent wrote/optimized each post)
- "Built with PRISM" badge in footer

### Capability Proof
- 7 real internal projects as clients: Praxiom, Polaris, Pulse, Einstein Labs, Abhishek's Personal Blog, Pylon, Parallax
- Each project card shows specific PRISM usage (which collections, which agents, which features)
- Quantified metrics: 10 agents, sub-6s publish-to-live, 94 avg SEO score, 48s brief-to-ready
- Technical benchmarks: embedding dimensions, chunk sizes, queue concurrency, model assignments

### Client Logos
Scrolling carousel with 7 project logos/wordmarks. Repeated on homepage, /customers, /pricing, and persona pages.

---

## Homepage — 16 Sections

### Section 1: Announcement Banner
- Top strip above nav, full-width, dismissible (localStorage persistence)
- Green dot + "Now powering 7 products across the Praxiom suite"
- Links to /customers

### Section 2: Hero — Split Layout
- **Left side:**
  - Badge: "Now in beta · v1.0" (pulse animation)
  - Headline: "The AI-native CMS that writes, optimizes, and **ships.**" — "ships." in Electric Indigo
  - Subtitle: "10 AI agents. One publishing pipeline. From brief to live page in under 6 seconds."
  - CTAs: [Get started free →] primary button + [See how it works] ghost link (scrolls to pipeline section)
- **Right side:**
  - Product screenshot in macOS window frame component
  - Shows PRISM dashboard: sidebar with collections (Posts, Newsletters, Case Studies, Docs, Snippets, Pages), main content area with recent drafts, agent activity indicators, publishing status badges (draft/in_review/published)

### Section 3: Pain Points Strip
- Heading: "The old way is broken"
- 8 red-tinted chips/tags, each a real pain point:
  1. "Manual SEO optimization"
  2. "Content silos everywhere"
  3. "No AI in the loop"
  4. "Slow publish cycles"
  5. "One-size-fits-all CMS"
  6. "Headless = no intelligence"
  7. "Tenant isolation hacks"
  8. "Compliance afterthought"

### Section 4: Client Logos Strip
- "Powering content for" — auto-scrolling logo carousel
- 7 logos: Praxiom, Polaris, Pulse, Einstein Labs, Pylon, Parallax, Abhishek.dev
- CSS marquee animation, duplicated for seamless loop

### Section 5: Agent Pipeline Walkthrough — "You write a brief. PRISM does the rest."
- Full step-by-step narrative with real timestamps showing autonomous operation
- Each step shows: timestamp, agent name, what it does, simulated output

**Steps:**

| Time | Agent | Action | Output |
|------|-------|--------|--------|
| 0:00 | You | Write a 3-line brief (or approve a Strategy Agent suggestion) | "Write a blog post about semantic search. Target: developers. Tone: technical." |
| 0:03 | Research Agent | Produces findings with citations | 5-10 findings with claims, details, and sources |
| 0:10 | Writer Agent | Generates publication-ready draft | ~1,500 words in Lexical JSON, 4 tone modes available |
| 0:18 | Editor Agent | Revises for quality | Removes redundancy, fixes passive voice, logs all changes |
| 0:22 | Brand Voice Agent | Adjusts to tenant rubric | Vocabulary and rhythm matched to brand |
| 0:26 | Fact-Check Agent | Validates claims against research | Flags: unsupported / vague / contradicted / outdated |
| 0:30 | SEO Agent | Optimizes everything | seoTitle (70 chars), seoDescription (160 chars), slug, 3-5 internal links via pgvector |
| 0:36 | Headline Agent | Generates 5 scored variants | 5 styles (curiosity, data-led, how-to, question, bold), scored 0-100, winner auto-selected |
| 0:40 | Image Agent | Generates featured image | 1792x1024 via DALL-E 3, auto-uploaded to Media collection |
| 0:48 | ✅ Ready | Complete post in review queue | One click to publish. ISR pushes live in 6 seconds. |

- Footer callout: "The old way: 4-6 hours across 3 people and 5 tools. PRISM: 48 seconds of autonomous work + your approval click."

### Section 6: "PRISM works while you sleep"
- 3-column card grid showing autonomous operations:

**Card 1 — Nightly Strategy Scan:**
- Strategy Agent runs on pg-boss cron (default 0 6 * * * UTC)
- Scrapes competitor URLs configured per tenant (cheerio, SSRF-protected)
- Semantic search against existing content (cosine similarity < 0.55 = gap)
- Scores gaps: 50% novelty, 30% competitor frequency, 20% performance
- Auto-generates content briefs with status: 'suggested'

**Card 2 — Auto-Distribution:**
- Distribution Agent fires on publish
- LinkedIn via Community Management API (UGC Posts)
- Twitter/X via v2 API with auto-threading at 280-char sentence boundaries
- Repurposer creates newsletter draft with subject + preheader + body
- Tracked via Distributions collection (draft/scheduled/published/failed)

**Card 3 — Continuous Optimization:**
- Headline A/B testing: all 5 variants rotate for visitors
- Statistical significance: requires 1000+ impressions AND 10%+ CTR advantage
- Winner auto-promoted, no human intervention
- SEO Agent scores tracked, content refresh suggestions surfaced

### Section 7: "The numbers" — Quantified Impact
- Large-typography metric cards (counter animation on scroll)

| Metric | Value | Context |
|--------|-------|---------|
| Brief to review-ready | 48s | Was 4-6 hours |
| Specialized AI agents | 10 | Working in sequence |
| Publish to live page | 6s | Via ISR revalidation |
| Manual SEO work | 0 | Ever again |
| Tenants with zero leakage | ∞ | Row-level SQL isolation |
| Autonomous operation | 24/7 | Strategy scans, A/B tests, distribution |
| Avg SEO score | 94/100 | Across all generated content |

### Section 8: "Your first week with PRISM"
- Day-by-day timeline showing compounding value:

| Day | What happens |
|-----|-------------|
| Day 1 | Connect your stack, import existing content. PRISM indexes everything. Semantic embeddings generated for your entire library. |
| Day 2 | Submit your first brief. The full pipeline runs. You review and publish your first AI-generated post in under 2 minutes. |
| Day 3 | Strategy Agent delivers its first overnight scan. 3 content gaps identified, briefs auto-generated, waiting in your queue. |
| Day 5 | 5 posts published. A/B headline tests running. Distribution Agent has sent 3 newsletters. SEO scores averaging 91. |
| Day 7 | You've published more content this week than last quarter. And you spent less than 30 minutes total reviewing it. The system is learning your voice, your audience, your standards. |

### Section 9: Bento Feature Grid — "Built different"
- Praxiom-style mixed-size cards with embedded UI mockups
- 8 cards, each with overline → headline → description → embedded mockup

**Card layout (2-row bento):**

Row 1 (large + small + small):
1. **AI Pipeline** (2/3 width) — "10 specialized agents. One orchestrated pipeline." + agent activity log mockup showing real-time agent statuses
2. **Multi-Tenant** (1/3) — "Infinite tenants. Zero leakage." + tenant switcher mockup
3. **Semantic Search** (1/3) — "Ask questions, not keywords." + search results mockup with cosine scores

Row 2 (small + small + large):
4. **Consumer SDK** (1/3) — "Type-safe from CMS to frontend." + TypeScript code snippet showing createPrismClient usage
5. **Review Workflow** (1/3) — "Draft → Review → Approved → Live." + status board mockup with publish gate
6. **Distribution** (2/3 width) — "Publish once. Distribute everywhere." + webhook activity log with HMAC signatures

Row 3 (equal):
7. **Audit & Security** (1/2) — "Every action logged. Every agent traced." + audit event log mockup
8. **Translation** (1/2) — "12 languages. One click." + language grid with supported languages (es, fr, de, ja, zh, pt, it, nl, ru, ko, ar, hi)

### Section 10: Before/After — "Traditional CMS vs. PRISM"
- Side-by-side split comparison with real workflow details

**Without PRISM (red-tinted):**
- Writer drafts in Google Docs — 2 hrs
- Copy to WordPress — 15 min
- SEO in Ahrefs/Surfer — 30 min
- Designer creates images in Figma/Canva — 1 hr
- Editor reviews in Notion — 1 hr
- Dev deploys — 30 min
- Marketer sends newsletter — 20 min
- **Total: 5+ hours, 3 people, 6 tools**

**With PRISM (indigo-tinted):**
- You write a 3-line brief — 30 sec
- 10 agents run autonomously — 48 sec
- You review the result — 3 min
- One click to publish — 1 sec
- ISR pushes live — 6 sec
- Auto-distributed to all channels — instant
- **Total: 4 minutes, 1 person, 1 tool**

### Section 11: Testimonials — Real Project Quotes
- 4-5 quote cards from real projects using PRISM
- Each quote grounded in actual PRISM features (specific agents, specific capabilities)
- Role and project attribution

### Section 12: Dogfooding Widget — "This page runs on PRISM"
- Expanded from current LiveWidget
- Shows latest 3 blog posts (fetched live via @prism/core client.posts.list())
- Each post card shows: title, date, the agent pipeline that produced it, SEO score
- "Powered by PRISM" badge with pulse animation

### Section 13: Persona Tabs — "Built for how you work"
- 3 tabbed cards (tab navigation component):
  - **Content Teams** — AI pipeline, review workflows, brand voice, A/B testing → CTA to /content-teams
  - **Developers** — SDK, API, architecture, MCP server, semantic search → CTA to /developers
  - **Enterprise** — Multi-tenant, security, audit trails, compliance → CTA to /enterprise

### Section 14: Pricing Preview
- Compact 3-tier preview (not the full comparison table):
  - Starter: $0/mo — 1 tenant, 50 agent runs/mo, community support
  - Pro: $199/mo — 5 tenants, unlimited agent runs, priority support, custom models
  - Enterprise: Custom — unlimited tenants, SSO, audit API, dedicated support, on-prem option
- "See full pricing →" link to /pricing

### Section 15: Final CTA Band
- "Start building with PRISM"
- Dual CTAs: [Get started free →] + [Book a demo]
- Indigo radial glow background
- EKG line decorative element

### Section 16: Footer
- Unchanged from current (4-column grid: brand+suite, product, resources, legal)
- Add /agents, /customers, /content-teams, /developers, /enterprise links

---

## /agents — "Meet the team that never sleeps"

### Hero
- Headline: "10 agents. 3 pipelines. Zero bottlenecks."
- Subtitle: "Every agent is a specialist — one job, done exceptionally. They hand off through a pg-boss queue, run in parallel where possible, and record every step for full auditability. You review the result. They do the work."

### Interactive Pipeline Diagram
- Visual flowchart showing the Content Pipeline: Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image
- Each node is clickable — scrolls to the agent's detail card
- Animated data flow between nodes (Framer Motion)
- Below: two smaller pipeline diagrams for Repurpose Pipeline and Translate Pipeline

### Agent Detail Cards — Bento Grid
Each of the 10 agents gets a card with these exact specs:

**1. Research Agent**
- Model: Claude Haiku
- Input: Content brief (topic, target audience, keywords)
- Output: { findings: [{claim, detail, sources}], sources: string[], summary: string }
- Role: First step — produces 5-10 findings with citations, deduplicated source list

**2. Writer Agent**
- Model: Claude Sonnet (the most capable model for creative work)
- Input: Research findings + content brief
- Output: { body: LexicalBody, excerpt: string }
- Role: Produces publication-ready draft. 4 tone modes: professional (800-1200w), conversational (600-1000w), technical (1000-1500w), storytelling (1200-1800w)

**3. Editor Agent**
- Model: Claude Sonnet
- Input: Writer's draft
- Output: { body: LexicalBody, changes: string[] }
- Role: Revises for redundancy, weak transitions, passive voice, jargon. Returns changelog of edits

**4. Brand Voice Agent**
- Model: Claude Haiku
- Input: Edited draft + tenant.brandVoiceRubric (rich text)
- Output: { body: LexicalBody }
- Role: Adjusts vocabulary, sentence rhythm, and persona to match tenant's brand rubric. No rubric = neutral professional tone

**5. Fact-Check Agent**
- Model: Claude Haiku
- Input: Brand-voiced draft + Research Agent findings
- Output: { body: passthrough, flags: [{claim, severity, suggestion}] }
- Role: Compares claims against research. 4 severity levels: unsupported, vague, contradicted, outdated. Does NOT modify body. Skips opinions

**6. SEO Agent**
- Model: Claude Haiku
- Input: Fact-checked draft + pgvector semantic search results
- Output: { body: LexicalBody, seoTitle: string (70 chars), seoDescription: string (160 chars), slug: string, internalLinks: [{docId, anchor}] }
- Role: Optimizes headings for keywords. Generates all SEO metadata. Uses pgvector to find related docs and weaves 3-5 internal links

**7. Headline Agent**
- Model: Claude Haiku
- Input: SEO-optimized draft
- Output: { title: string (winner), alternatives: string[4], scoreBreakdown: Record<style, score> }
- Role: 5 variants in 5 styles (curiosity, data-led, how-to, question, bold). Scored 0-100 on click-worthiness × keyword density × length appeal

**8. Image Agent**
- Model: DALL-E 3
- Input: Article topic + first 400 chars + tenant.imageStylePrompt
- Output: { mediaId: string, prompt: string, model: string }
- Role: Generates 1792×1024 featured image. Auto-uploads to Payload Media with aiGenerated: true

**9. Repurposer Agent**
- Model: Claude Haiku
- Trigger: POST /api/agents/repurpose/trigger (requires published post)
- Output: { linkedinPost: string (1200-1500 chars), twitterThread: string[] (8-12 tweets, max 280 chars), newsletterDraft: { subject (80 chars), preheader (150 chars), body: LexicalBody } }
- Role: Three formats simultaneously from one published article

**10. Translator Agent**
- Model: Claude Haiku
- Trigger: POST /api/agents/translate/trigger (requires published post)
- Output: { translated: { title, body: LexicalBody, excerpt, seoTitle, seoDescription } }
- Role: Translates to 12 languages (es, fr, de, ja, zh, pt, it, nl, ru, ko, ar, hi). Preserves Lexical structure — only translates text node contents. Creates sibling documents with -lang slug suffix

### Autonomous Systems Section
Three non-pipeline systems that run without human input:

**Strategy Agent:**
- Scrapes competitor URLs (cheerio, SSRF-protected)
- Extracts topics from h1/title tags
- Runs pgvector similarity against existing content (threshold: cosine < 0.55)
- Scores gaps: 50% novelty weight, 30% competitor frequency, 20% performance proxy
- Picks top 5 gaps and generates content briefs with status: 'suggested', source: 'strategy_agent'
- Runs on pg-boss cron per tenant (configurable, default 0 6 * * * UTC)

**Headline A/B Testing:**
- All 5 headline variants rotate randomly for visitors
- shouldDeclareWinner() requires 1000+ impressions AND 10%+ CTR advantage
- Winner auto-promoted as primary
- pickVariantForVisitor() does random split among non-winners, always serves declared winner

**Distributor:**
- LinkedIn via Community Management API (UGC Posts)
- Twitter/X via v2 API with auto-threading at 280-char sentence boundaries
- Tracked via Distributions collection (status: draft/scheduled/published/failed, externalId, externalUrl)

### Technical Infrastructure Footer
Three cards:
1. **Queue: pg-boss** — 6 job types, prism_jobs schema, 7-day archive, 14-day delete, configurable concurrency
2. **Two worker modes** — Daemon (pg-boss long-poll, real-time) or Tick (Vercel Cron, serverless, ≤60s latency)
3. **5 LLM providers** — Anthropic, OpenAI, Google, Mistral, Ollama. Per-tenant override via agentConfig JSON. Unknown providers treated as OpenAI-compatible (Groq, Together, Fireworks, vLLM)

---

## /customers — "7 products. One content engine."

Hero with headline + subtitle explaining that PRISM was built to power a multi-product suite.

### Project Cards
Each project gets a card showing: project name, logo/initial, what the product does, how it uses PRISM (specific collections, specific agents, specific features), and a contextual quote.

| Project | What it is | PRISM usage |
|---------|-----------|-------------|
| Praxiom | Product intelligence platform | Blog, docs, changelog, research reports. Heavy Strategy Agent use for competitive content. Multi-tenant: 3 workspaces |
| Polaris | Product analytics platform | Technical docs, API reference, integration guides. SEO Agent drives organic traffic. Translator Agent serves docs in 4 languages |
| Pulse | Design system | Component docs, design tokens reference, changelog, migration guides. Brand Voice Agent ensures consistent Pulse terminology |
| Einstein Labs | Engineering studio | Case studies, project showcases, team blog. Repurposer Agent distributes every case study to LinkedIn + newsletter |
| Pylon | Developer toolkit | API docs, tutorials, snippets library. Consumer SDK (@prism/core) powers the docs site with ISR |
| Parallax | Infrastructure platform | Status page content, incident post-mortems, infrastructure blog. Fact-Check Agent validates technical claims |
| Abhishek's Blog | Personal blog & portfolio | Long-form technical writing, project showcases. Full AI pipeline. Semantic search for readers |

### Footer CTA
"Join them" → links to /pricing or /contact

---

## /content-teams — "Your content team just got 10 new specialists."

### Pain Framing Section
"You're managing 6 tools, 3 freelancers, and a Notion board. Meanwhile, your competitors are publishing daily with AI. You need an autonomous content engine, not another editor plugin."

### Key Features (with embedded mockups)

1. **AI Content Pipeline** — Brief → 10 agents → review-ready in 48 seconds. Embedded mockup: the content brief form with topic, audience, tone selector, keywords
2. **4 Tone Modes** — Professional, conversational, technical, storytelling. Each calibrated to different word count ranges. Show the tone selector UI
3. **Brand Voice Agent** — Upload your brand rubric (rich text). Every piece matches your vocabulary, rhythm, and persona. Show the rubric editor
4. **Review Workflow** — Draft → In Review → Approved → Published. Publish gate blocks premature publishing. Email notifications to editors via Resend. Show the review queue
5. **Fact-Check Agent** — Validates every claim against research. 4 severity levels. Catches unsupported claims before your audience does. Show the flags panel
6. **Headline A/B Testing** — 5 variants auto-generated and rotated. Statistical significance required (1000+ impressions, 10%+ CTR advantage). Winner auto-promoted. Show the headline variants with scores
7. **Repurposer** — One published article → LinkedIn post + Twitter thread + newsletter draft. No copy-pasting between platforms. Show the three output formats
8. **Strategy Agent** — Wakes up every morning, scans your competitors, identifies content gaps, generates briefs. You arrive to a prioritized content calendar. Show the suggested briefs queue

### Testimonial + CTA
Quote from the content perspective + "Start publishing faster →"

---

## /developers — "The CMS that speaks your language."

### Code Examples Section (real, from @prism/core)

```typescript
import { createPrismClient } from '@prism/core';

const prism = createPrismClient({
  baseUrl: 'https://cms.example.com',
  apiKey: 'prk_your_read_key',
});

// Fetch all published posts
const { docs, totalPages } = await prism.posts.list({
  page: 1,
  limit: 10,
  depth: 1,
});

// Fetch a single post by slug
const post = await prism.posts.bySlug('semantic-search-guide');

// Trigger the AI content pipeline
const job = await prism.agents.triggerContent(briefId);

// Check agent job status
const status = await prism.agents.job(job.id);
// status.steps: [{agent, status, tokensIn, tokensOut, duration}]

// Semantic search
const results = await prism.raw('/api/search?q=pgvector+embeddings&limit=5');
```

### Architecture Deep-Dive Cards (Praxiom bento style)

1. **Payload v3 + Next.js 15** — Server components, React 19, App Router. Collections defined as typed config objects. Hooks for lifecycle events (beforeChange, afterChange)
2. **pg-boss Job Queue** — 6 job types: content-pipeline, repurpose-pipeline, translate-pipeline, embed-document, strategy-scan, post-distribution. Schema: prism_jobs. Configurable concurrency via AGENT_PIPELINE_CONCURRENCY (default 2) and AGENT_EMBED_CONCURRENCY (default 5)
3. **pgvector Semantic Search** — text-embedding-3-small (1536 dimensions). Chunking: 512 tokens with 128-token overlap, smart boundary detection (paragraph > sentence > word). HNSW index with vector_cosine_ops. Multi-chunk search with DISTINCT ON best chunk per document
4. **Vercel AI SDK** — generateObject() with Zod-validated structured output for all agents. Type-safe input/output guaranteed at runtime
5. **5 LLM Providers** — Anthropic, OpenAI, Google, Mistral, Ollama. Resolution: tenant agentConfig JSON → env vars → defaults. Unknown providers treated as OpenAI-compatible
6. **Consumer SDK** — @prism/core: 11 resource accessors (posts, newsletters, caseStudies, docs, snippets, pages, tags, media, tenants, contentBriefs, contentPerformance). Retry with exponential backoff (3 attempts, 200ms base). Error hierarchy: PrismError → PrismApiError/PrismNetworkError → PrismAuthError

### MCP Server Section
- JSON-RPC 2.0 server at @prism/mcp
- 6 tools: get_posts, get_post, get_newsletters, get_tags, search_content, get_case_studies
- CLI entry point for Claude Desktop and MCP-compatible agents
- Show installation/setup example

### Semantic Search API
- Endpoint: GET /api/search?q=<query>&limit=<n>&collection=<col>
- Auth: prk_* (read-only) or prag_* (write/agent) API key
- Pipeline: Lexical JSON → plain text extraction → 512-token chunking (128 overlap) → text-embedding-3-small (1536d) → HNSW cosine index → multi-chunk dedup → enriched results with doc metadata

### Per-Tenant Agent Config
- Show the resolution chain: tenant.agentConfig → env vars → defaults
- Model assignment table:

| Agent | Default Provider | Default Model |
|-------|-----------------|---------------|
| research | Anthropic | claude-haiku-4-5 |
| writer | Anthropic | claude-sonnet-4-6 |
| editor | Anthropic | claude-sonnet-4-6 |
| factCheck | Anthropic | claude-haiku-4-5 |
| brandVoice | Anthropic | claude-haiku-4-5 |
| seo | Anthropic | claude-haiku-4-5 |
| headline | Anthropic | claude-haiku-4-5 |
| image | OpenAI | dall-e-3 |
| repurposer | Anthropic | claude-haiku-4-5 |
| translator | Anthropic | claude-haiku-4-5 |

### CTA
"Read the docs →" + "Get started free →"

---

## /enterprise — "Enterprise content infrastructure, not enterprise content theater."

### Multi-Tenant Isolation
- Row-level SQL WHERE clauses via tenantScopedRead/tenantScopedWrite access functions (not application-level filtering)
- Two API key types: prk_* (read-only) and prag_* (write/agent) with middleware gate on all routes
- Subdomain routing via tenant resolver with in-memory 60s TTL cache
- Per-tenant theming, branding, and agent configuration
- Zero cross-tenant data leakage — enforced at the database level

### Audit Trail
- Immutable AuditEvent records for every action
- Fields: actor (human/agent/system), action (create/update/publish/delete), field-level JSON diff (oldValue/newValue), IP address, user agent, timestamp
- Agent pipeline step recording: agent name, status (pending/running/done/failed/skipped), startedAt, completedAt, outputPreview, error, model used, tokensIn, tokensOut
- Full traceability from brief to published content

### Review Workflow & Publish Gate
- publishingFields: reviewStatus (draft | in_review | approved) + publishedAt on all content collections
- Publish gate hook: blocks _status: 'published' unless reviewStatus === 'approved'
- Auto-publish policy per tenant: 'auto_publish' (auto-approves) or 'review_required' (requires human approval)
- Review notifier: detects reviewStatus transition to 'in_review', emails editors/admins with notifyOnReviewReady: true via Resend

### Security
- HMAC-SHA256 webhook signatures (x-prism-signature header)
- API key gate middleware on all API routes
- Cookie-authenticated admin requests bypass API key gate
- SSRF protection on Strategy Agent's competitor scraper
- Zod validation on all agent inputs and outputs (runtime type safety)
- Rate limiting on API endpoints
- Per-tenant API key scoping — keys can only access their own tenant's data

### Scalability
- pg-boss queue: configurable pipeline concurrency (env AGENT_PIPELINE_CONCURRENCY, default 2), embed concurrency (env AGENT_EMBED_CONCURRENCY, default 5)
- Two worker modes: daemon (pg-boss long-poll, real-time latency) or tick (Vercel Cron or POST /api/agents/tick, serverless-friendly, ≤60s latency)
- Webhook delivery: dedicated retry system with exponential backoff (5s, 20s, 45s), max 3 attempts
- Embedding index: HNSW algorithm for approximate nearest neighbor search — sub-millisecond query times even at 100k+ documents

### CTA
"Talk to sales →" + "See pricing →"

---

## /features — 8 Pillars (Rewrite)

Each pillar gets a full section with overline → headline → 200+ word description → embedded UI mockup. Organized in a Praxiom-style bento grid.

### Pillar 1: AI Content Pipeline
The heart of PRISM. 8 sequential agents orchestrated by pg-boss, each with Zod-validated I/O and configurable models. Describe the full pipeline from brief to published content. Explain auto-publish vs. review-required policies. Show the agent activity panel mockup.

### Pillar 2: Multi-Tenant Architecture
Row-level isolation enforced at the SQL level. Subdomain routing, per-tenant theming, scoped API keys (prk_* read / prag_* write), tenant resolver with 60s cache. Explain how one PRISM instance serves unlimited tenants without data leakage. Show the tenant switcher mockup.

### Pillar 3: Semantic Search
pgvector with text-embedding-3-small (1536 dimensions). Smart chunking: 512 tokens with 128-token overlap, preferring paragraph then sentence then word boundaries. HNSW cosine index for sub-ms queries. Multi-chunk search with DISTINCT ON best chunk per document. Show the search results mockup with cosine similarity scores.

### Pillar 4: Consumer SDK (@prism/core)
Type-safe REST client with 11 resource accessors, agent triggers, and analytics. Exponential backoff retry (3 attempts, 200ms base). Error hierarchy: PrismError → PrismApiError/PrismNetworkError → PrismAuthError. Show TypeScript code example.

### Pillar 5: Publishing & Distribution
Review workflow with publish gate. HMAC-SHA256 signed webhooks on publish. ISR revalidation via @prism/next. Repurposer Agent generates LinkedIn + Twitter + newsletter simultaneously. Distributor posts to social platforms. Show the webhook activity log mockup.

### Pillar 6: Content Collections
6 collection types: Posts, Newsletters, Case Studies, Docs, Snippets, Pages. Each with publishing fields (reviewStatus, publishedAt), tenant scoping, full-text search, and semantic search indexing. Show the collections sidebar mockup.

### Pillar 7: Audit & Compliance
Immutable AuditEvent records with field-level diffs. Agent step telemetry (model, tokens, duration). Actor attribution (human/agent/system). Full pipeline traceability. Show the audit event log mockup.

### Pillar 8: MCP Server
JSON-RPC 2.0 MCP server with 6 tools. CLI entry point for Claude Desktop. Wraps @prism/core. Show the tool list and integration example.

---

## /pricing — Enhanced

### 3-Tier Cards
Keep existing tiers with enhanced detail:

**Starter ($0/mo):** 1 tenant, 50 agent pipeline runs/mo, 1,000 semantic search queries/mo, community support, all 10 agents, review workflow, basic audit log

**Pro ($199/mo):** 5 tenants, unlimited agent runs, unlimited search, priority email support, custom LLM providers per agent, A/B headline testing, Strategy Agent scheduling, distribution integrations, full audit trail

**Enterprise (Custom):** Unlimited tenants, SSO/SAML, audit API access, dedicated support, on-prem deployment option, custom SLAs, bulk volume discounts, white-label options

### Feature Comparison Table
Full matrix comparing all three tiers across: agents, tenants, pipeline runs, search queries, worker mode, LLM providers, review workflow, A/B testing, strategy scans, distribution, audit trail, support level, SSO, API access

### Monthly/Annual Toggle
Annual billing with 2 months free (badge: "Save 17%")

### FAQ (8-10 questions)
1. "Can I use my own LLM?" — Yes, per-tenant agentConfig JSON lets you swap any agent to any provider (Anthropic, OpenAI, Google, Mistral, Ollama, or any OpenAI-compatible endpoint)
2. "How does multi-tenant billing work?" — Starter: 1 tenant. Pro: up to 5. Enterprise: unlimited. Each tenant has isolated content, API keys, and agent config
3. "What happens when I hit the agent run limit?" — Pipeline runs are queued but not processed until the next billing cycle. Upgrade to Pro for unlimited
4. "Is there a free trial for Pro?" — Yes, 14 days free with no credit card required
5. "Can I self-host?" — Enterprise tier includes on-prem deployment option
6. "What's the difference between daemon and tick worker modes?" — Daemon: real-time via pg-boss long-poll, best for dedicated hosts. Tick: serverless-friendly via Vercel Cron, ≤60s latency
7. "How is content isolated between tenants?" — Row-level SQL WHERE clauses. Not application-level filtering. Every query is scoped to the authenticated tenant
8. "What models do the agents use by default?" — Writer and Editor use Claude Sonnet. All others use Claude Haiku. Image uses DALL-E 3. All configurable per-tenant

### Social Proof
Client logos strip repeated

---

## /about — Rewrite

### Origin Story
"We were building 7 products and realized we were solving the same content problem 7 times. Every product needed a blog, docs, case studies, newsletters. Every team was using different tools, different workflows, different publishing processes. So we built PRISM — one content engine that powers all of them."

### Technical Philosophy
Three principles that drove every architecture decision:
1. **Specialist agents over monolithic prompts** — Each agent does one thing. The Writer writes. The Editor edits. The SEO Agent optimizes. No 10,000-token mega-prompt trying to do everything at once.
2. **Queue-based orchestration over request-response** — pg-boss handles sequencing, retries, and concurrency. The pipeline doesn't block your request thread. Jobs complete in the background.
3. **Row-level isolation over application-level filtering** — Tenant security isn't an if-statement in your code. It's a WHERE clause in every SQL query. Enforced at the database level, not the application level.

### The Praxiom Suite
How PRISM fits alongside the other products: Praxiom (product intelligence), Polaris (analytics), Pulse (design system), Pylon (dev tools), Parallax (infrastructure). All share the PULSE design language. All powered by PRISM for content.

### Build Timeline
6 phases from foundation to marketing:
- Phase 1: Foundation — Payload v3, PostgreSQL, multi-tenant, API keys, Lexical editor
- Phase 2: Content Collections — 6 collection types, publishing pipeline, webhooks, ISR, full-text search
- Phase 3: AI Engine — 10 agents, 3 pipelines, pg-boss queue, pgvector embeddings, Strategy Agent
- Phase 4: Distribution — Repurposer, Distributor, social platform integrations, MCP server
- Phase 5: Analytics — Content performance tracking, SEO scoring, agent telemetry
- Phase 6: Enterprise — Subdomain routing, per-tenant theming, rate limiting, audit logging

425+ tests. 184 commits. Built in one continuous development cycle.

---

## Infrastructure Improvements

### Mobile Navigation
- Hamburger icon replaces nav links below 768px breakpoint
- Slide-out drawer from right with all nav links + CTA
- Backdrop blur overlay on the page behind
- Close on Escape key and outside click
- Smooth Framer Motion enter/exit transitions

### Blog Body Rendering
- Implement a Lexical JSON → React component renderer
- Handle node types: text, paragraph, heading (h1-h6), list (bullet/ordered), list-item, link, code, quote, horizontalrule
- Style with PULSE tokens (indigo accents on links, surface-depth on code blocks)
- Used on /blog/[slug] and /case-studies/[slug] pages

### Announcement Banner Component
- Full-width strip above nav (not inside nav)
- Content: green dot + "Now powering 7 products across the Praxiom suite" + link to /customers
- Dismissible via X button
- localStorage key 'prism-banner-dismissed' persists dismissal
- Re-shows on content change (version key in localStorage)

### Product UI Mockup Components
Reusable React components rendering PRISM dashboard elements inside macOS-style window frames (three colored dots in title bar). Built as styled HTML/CSS, no images.

Components needed:
1. **WindowFrame** — macOS-style wrapper with title bar (red/yellow/green dots), title text, optional toolbar
2. **DashboardMockup** — Sidebar with collections + main area with content cards
3. **AgentActivityMockup** — Real-time agent status log (running/done/queued indicators)
4. **ContentBriefMockup** — Brief form with topic, audience, tone, keywords fields
5. **ReviewQueueMockup** — List of posts with status badges (draft/in_review/approved)
6. **SearchResultsMockup** — Query input + results with cosine similarity scores
7. **TenantSwitcherMockup** — Dropdown with tenant names and active indicator
8. **AuditLogMockup** — Event log with actor, action, timestamp, diff preview
9. **WebhookLogMockup** — Delivery log with status, signature, retry count
10. **CodeSnippetMockup** — TypeScript code with syntax highlighting in a terminal-style frame

### Scroll Animations Enhancement
- Staggered card entrances using Framer Motion whileInView
- Counter animations for stat numbers (0 → 48s, 0 → 10, etc.) using useInView + useMotionValue
- Pipeline step-by-step progressive reveal on scroll (each step fades in as user scrolls)
- Logo carousel auto-scroll with CSS animation
- Parallax depth effect on hero product screenshot

### Nav Updates
- Add new links: Features dropdown or expanded nav with Agents, Customers
- Update CTA: "Get started →" links to NEXT_PUBLIC_CMS_URL (already implemented)
- Add persona links in a dropdown/mega-menu: Content Teams, Developers, Enterprise

---

## Testing Strategy

All new components get Vitest + Testing Library tests. Target: maintain 100% component test coverage.

Test categories:
1. **Render tests** — Each section/component renders without errors
2. **Content tests** — Key copy (headlines, agent names, metrics) is present and correct
3. **Interaction tests** — Mobile nav toggle, tab switching, banner dismissal
4. **Responsive tests** — Components render correctly at mobile breakpoints
5. **Data tests** — LiveWidget and blog pages handle empty/error states gracefully

---

## File Structure (New/Modified)

```
apps/marketing/src/
├── components/
│   ├── layout/
│   │   ├── Nav.tsx                    # MODIFY: mobile hamburger, new links
│   │   ├── MobileNav.tsx              # NEW: slide-out drawer
│   │   ├── AnnouncementBanner.tsx     # NEW: dismissible top strip
│   │   └── Footer.tsx                 # MODIFY: add new page links
│   ├── sections/
│   │   ├── Hero.tsx                   # REWRITE: split layout + product screenshot
│   │   ├── PainPoints.tsx             # NEW: red-tinted pain point chips
│   │   ├── ClientLogos.tsx            # NEW: scrolling logo carousel
│   │   ├── AgentPipeline.tsx          # NEW: step-by-step pipeline walkthrough
│   │   ├── WhileYouSleep.tsx          # NEW: 3-card autonomous operations
│   │   ├── TheNumbers.tsx             # NEW: quantified metrics with counters
│   │   ├── FirstWeek.tsx              # NEW: day-by-day timeline
│   │   ├── BentoFeatures.tsx          # NEW: replaces FeaturesGrid, bento layout
│   │   ├── BeforeAfter.tsx            # NEW: side-by-side workflow comparison
│   │   ├── PersonaTabs.tsx            # NEW: 3-tab persona preview
│   │   ├── PricingPreview.tsx         # NEW: compact 3-tier preview
│   │   ├── Testimonials.tsx           # REWRITE: real project quotes
│   │   ├── LiveWidget.tsx             # REWRITE: expanded with agent attribution
│   │   ├── CtaBand.tsx                # MINOR: stronger copy
│   │   ├── HowItWorks.tsx             # DELETE: replaced by AgentPipeline
│   │   ├── FeaturesGrid.tsx           # DELETE: replaced by BentoFeatures
│   │   └── SocialProofStrip.tsx       # DELETE: replaced by ClientLogos
│   ├── mockups/
│   │   ├── WindowFrame.tsx            # NEW: macOS window wrapper
│   │   ├── DashboardMockup.tsx        # NEW: CMS dashboard
│   │   ├── AgentActivityMockup.tsx    # NEW: agent status log
│   │   ├── ContentBriefMockup.tsx     # NEW: brief form
│   │   ├── ReviewQueueMockup.tsx      # NEW: review status board
│   │   ├── SearchResultsMockup.tsx    # NEW: semantic search results
│   │   ├── TenantSwitcherMockup.tsx   # NEW: tenant dropdown
│   │   ├── AuditLogMockup.tsx         # NEW: audit event log
│   │   ├── WebhookLogMockup.tsx       # NEW: webhook delivery log
│   │   └── CodeSnippetMockup.tsx      # NEW: syntax-highlighted code
│   └── content/
│       └── LexicalRenderer.tsx        # NEW: Lexical JSON → React
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx                   # REWRITE: 16-section homepage
│   │   ├── features/page.tsx          # REWRITE: 8-pillar deep-dive
│   │   ├── pricing/page.tsx           # REWRITE: comparison table + FAQ
│   │   ├── about/page.tsx             # REWRITE: origin story + philosophy
│   │   ├── agents/page.tsx            # NEW: agent deep-dive
│   │   ├── customers/page.tsx         # NEW: 7 real projects
│   │   ├── content-teams/page.tsx     # NEW: persona page
│   │   ├── developers/page.tsx        # NEW: persona page
│   │   └── enterprise/page.tsx        # NEW: persona page
│   ├── blog/
│   │   └── [slug]/page.tsx            # MODIFY: add LexicalRenderer
│   └── case-studies/
│       └── [slug]/page.tsx            # MODIFY: add LexicalRenderer
```

**Estimated new/modified files:** ~45 component files + ~9 page files + tests
**Estimated total tasks:** 50-60
