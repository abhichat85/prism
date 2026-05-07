import type { Metadata } from 'next';
import { CtaBand } from '@/components/sections/CtaBand';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Six pillars of PRISM — AI Pipeline, Multi-tenant, Semantic Search, Consumer SDK, Distribution, Audit & Security.',
};

interface Pillar {
  title: string;
  overline: string;
  body: string;
  bullets: string[];
}

const PILLARS: Pillar[] = [
  {
    overline: 'Pillar 01',
    title: '10-agent AI pipeline',
    body:
      'Every brief flows through ten specialized agents — each owning one job, one prompt, one output schema. Failures in any single agent never crash the pipeline.',
    bullets: [
      'Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image → Publish → (optional) Distribute',
      'Per-tenant agent config: pick the model, prompt, or temperature you want',
      'Live step tracker in /admin shows tokens, latency, and output preview',
    ],
  },
  {
    overline: 'Pillar 02',
    title: 'Multi-tenant by default',
    body:
      'Built on the Payload multi-tenant plugin. Every collection is tenant-scoped at the SQL layer — no leak risk from forgotten manual filters.',
    bullets: [
      'Unlimited tenants per instance, isolated content scopes',
      'Per-tenant brand voice, image style, agent config, translation languages',
      'Read-only `prk_*` and write `prag_*` API keys auto-generated per tenant',
    ],
  },
  {
    overline: 'Pillar 03',
    title: 'Semantic search via pgvector',
    body:
      'Multi-chunk embeddings (512-token chunks, 128-token overlap) indexed with the pgvector HNSW index. Search by meaning across all your content.',
    bullets: [
      'Public `/api/search` endpoint with prk_* / prag_* auth',
      'DISTINCT-ON deduplication — best chunk per document',
      'Bring your own embedding model: OpenAI default, Ollama supported',
    ],
  },
  {
    overline: 'Pillar 04',
    title: 'Consumer SDK',
    body:
      'Four packages cover every consumer surface — server-side fetching, React hooks, Next.js ISR helpers, and an MCP server.',
    bullets: [
      '@prism/core — typed REST client with retry and error hierarchy',
      '@prism/react — SWR hooks (usePosts, useSearch, …)',
      '@prism/next — ISR static-params and revalidation handler',
      '@prism/mcp — Model Context Protocol server for Claude Desktop',
    ],
  },
  {
    overline: 'Pillar 05',
    title: 'Distribution & A/B testing',
    body:
      'Auto-post to LinkedIn and Twitter (with thread support) the moment a post goes live. Compare headline variants by impression-weighted CTR.',
    bullets: [
      'pg-boss queue with exponential retry + HMAC webhook signing',
      'Headline variants array per post; winner declared once statistically significant',
      'Distribution records track external IDs, URLs, and status',
    ],
  },
  {
    overline: 'Pillar 06',
    title: 'Audit, security, & compliance',
    body:
      'Immutable audit log on every write. TOTP 2FA, SSRF protection on outbound scrapes, and per-tenant rate limiting on the public API.',
    bullets: [
      'AuditEvents collection — append-only, even admins cannot delete',
      'TOTP 2FA via pure node:crypto (RFC 6238); recovery codes single-use, hashed',
      'Sliding-window rate limiter — 100 req/min for read keys, 30 req/min for agent keys',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section className="px-10 pt-20 pb-12 max-w-5xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Features
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-6 leading-[1.05]">
          Six pillars. <span className="accent">One platform.</span>
        </h1>
        <p className="text-[17px] text-text-2 max-w-2xl leading-relaxed">
          PRISM is not a CMS bolted onto an LLM. It is a content operating system designed
          around AI — every collection, every hook, every API route was written for the
          way agentic systems produce and ship content.
        </p>
      </section>

      <section className="px-10 pb-24 max-w-5xl mx-auto space-y-16">
        {PILLARS.map((pillar) => (
          <article key={pillar.title} className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-12 border-t border-[var(--pulse-border)] first:border-t-0 first:pt-0">
            <header>
              <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
                {pillar.overline}
              </div>
              <h2 className="text-[28px] font-extrabold text-text-1 -tracking-[0.025em] leading-tight">
                {pillar.title}
              </h2>
            </header>
            <div className="lg:col-span-2 space-y-5">
              <p className="text-[15px] text-text-2 leading-relaxed">{pillar.body}</p>
              <ul className="space-y-2">
                {pillar.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-[13px] text-text-3 leading-relaxed">
                    <span className="text-indigo mt-1">›</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <CtaBand />
    </>
  );
}
