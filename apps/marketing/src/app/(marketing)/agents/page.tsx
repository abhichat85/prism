import { AgentCard } from './components/AgentCard';
import { InfraCard } from './components/InfraCard';
import { Button } from '@/components/ui/Button';
import { CMS_URL } from '@/lib/constants';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Agents — PRISM',
  description: '10 agents. 3 pipelines. Zero bottlenecks. Meet the specialized AI workers that power every PRISM content pipeline.',
};

const PIPELINE_AGENTS = [
  { name: 'Research Agent', model: 'Claude Haiku', input: 'Content brief (topic, audience, keywords)', output: '{ findings: [{claim, detail, sources}], sources: string[], summary: string }', role: 'First step — produces 5–10 findings with citations, deduplicated source list. Structures everything the Writer needs.' },
  { name: 'Writer Agent', model: 'Claude Sonnet', input: 'Research findings + content brief', output: '{ body: LexicalBody, excerpt: string }', role: '4 tone modes: professional (800–1200w), conversational (600–1000w), technical (1000–1500w), storytelling (1200–1800w). Produces publication-ready Lexical JSON.' },
  { name: 'Editor Agent', model: 'Claude Sonnet', input: "Writer's draft", output: '{ body: LexicalBody, changes: string[] }', role: 'Revises for redundancy, weak transitions, passive voice, jargon. Returns full changelog of every edit.' },
  { name: 'Brand Voice Agent', model: 'Claude Haiku', input: 'Edited draft + tenant.brandVoiceRubric', output: '{ body: LexicalBody }', role: 'Adjusts vocabulary, sentence rhythm, and persona to match the tenant brand rubric. No rubric = neutral professional tone.' },
  { name: 'Fact-Check Agent', model: 'Claude Haiku', input: 'Brand-voiced draft + Research findings', output: '{ body: passthrough, flags: [{claim, severity, suggestion}] }', role: '4 severity levels: unsupported, vague, contradicted, outdated. Does NOT modify the body. Skips opinions. Flags every questionable claim.' },
  { name: 'SEO Agent', model: 'Claude Haiku', input: 'Fact-checked draft + pgvector semantic search results', output: '{ body, seoTitle (70c), seoDescription (160c), slug, internalLinks: [{docId, anchor}] }', role: 'Optimizes headings for keywords. Generates all SEO metadata. Uses pgvector to find related docs and weaves in 3–5 internal links.' },
  { name: 'Headline Agent', model: 'Claude Haiku', input: 'SEO-optimized draft', output: '{ title, alternatives: string[4], scoreBreakdown: Record<style, score> }', role: '5 variants in 5 styles: curiosity, data-led, how-to, question, bold. Scored 0–100 on click-worthiness × keyword density × length appeal. Winner auto-selected.' },
  { name: 'Image Agent', model: 'DALL-E 3', input: 'Article topic + first 400 chars + tenant.imageStylePrompt', output: '{ mediaId, prompt, model }', role: 'Generates 1792×1024 featured image. Auto-uploads to Payload Media collection with aiGenerated: true flag.' },
];

const STANDALONE_AGENTS = [
  { name: 'Repurposer Agent', model: 'Claude Haiku', trigger: 'POST /api/agents/repurpose/trigger (published post required)', input: 'Published post', output: '{ linkedinPost (1200–1500c), twitterThread: string[] (8–12 tweets, ≤280c each), newsletterDraft: { subject (80c), preheader (150c), body: LexicalBody } }', role: 'Three formats simultaneously. One published article → LinkedIn + Twitter thread + newsletter draft. Auto-threads Twitter at 280-char sentence boundaries.' },
  { name: 'Translator Agent', model: 'Claude Haiku', trigger: 'POST /api/agents/translate/trigger (published post required)', input: 'Published post + target language', output: '{ translated: { title, body: LexicalBody, excerpt, seoTitle, seoDescription } }', role: 'Translates to 12 languages: es, fr, de, ja, zh, pt, it, nl, ru, ko, ar, hi. Preserves Lexical structure — only translates text node contents. Creates sibling docs with -lang slug suffix.' },
];

const INFRA_CARDS = [
  { title: 'Queue: pg-boss', body: 'All pipeline jobs run through pg-boss in a dedicated prism_jobs schema. 7-day archive, 14-day delete. Configurable retry.', bullets: ['6 job types: content-pipeline, repurpose-pipeline, translate-pipeline, embed-document, strategy-scan, post-distribution', 'AGENT_PIPELINE_CONCURRENCY env (default 2)', 'AGENT_EMBED_CONCURRENCY env (default 5)', 'Full job history for audit and debugging'] },
  { title: 'Two worker modes', body: 'Run agents on dedicated infrastructure or serverless — your choice.', bullets: ['Daemon: pg-boss long-poll, real-time latency, best for always-on hosts', 'Tick: serverless-friendly, Vercel Cron or POST /api/agents/tick, ≤60s latency', 'Switch between modes with a single env var'] },
  { title: '5 LLM providers', body: 'Resolution chain: tenant agentConfig JSON → env vars → defaults. Per-agent, per-tenant.', bullets: ['Anthropic, OpenAI, Google, Mistral, Ollama', 'Unknown providers treated as OpenAI-compatible (Groq, Together, Fireworks, vLLM)', 'Model assignment table in per-tenant agentConfig JSON', 'Writer and Editor default to Sonnet; all others default to Haiku'] },
];

export default function AgentsPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-20 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">The team</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            10 agents. 3 pipelines.<br />
            <span className="accent">Zero bottlenecks.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mx-auto mb-8">
            Every agent is a specialist — one job, done exceptionally. They hand off through a pg-boss queue, run in parallel where possible, and record every step for full auditability. You review the result. They do the work.
          </p>
          <Button href={CMS_URL} size="lg">Get started free →</Button>
        </div>

        <div className="mb-16">
          <div className="mb-8">
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Content pipeline</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              Research → Writer → Editor → Brand Voice →<br />
              Fact-Check → SEO → Headline → Image
            </h2>
            <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl">
              8 sequential agents, each with Zod-validated I/O and configurable models. Runs end-to-end in ~48 seconds.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PIPELINE_AGENTS.map((a) => (
              <AgentCard key={a.name} {...a} />
            ))}
          </div>
        </div>

        <div className="mb-16">
          <div className="mb-8">
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">On-demand pipelines</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              Repurpose + Translate
            </h2>
            <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl">
              Triggered on published posts. Run independently from the content pipeline.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {STANDALONE_AGENTS.map((a) => (
              <AgentCard key={a.name} {...a} />
            ))}
          </div>
        </div>

        <div className="mb-16 p-8 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Autonomous system</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Strategy Agent
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            Runs on pg-boss cron (default 0 6 * * * UTC, configurable per tenant). Not part of the content pipeline — it runs independently overnight and seeds your brief queue.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
            {[
              ['What it does', 'Scrapes competitor URLs (cheerio · SSRF-protected), extracts topics from h1/title tags, runs pgvector similarity against your existing content (cosine < 0.55 = content gap).'],
              ['Gap scoring', '50% novelty weight + 30% competitor frequency + 20% performance proxy. Picks top 5 gaps.'],
              ['Output', "Generates content briefs with status: 'suggested', source: 'strategy_agent'. Waiting in your queue when you wake up."],
              ['Config', 'Cron schedule, competitor URLs, and similarity threshold are all configurable per tenant. Disable per-tenant with a single flag.'],
            ].map(([label, text]) => (
              <div key={label} className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="text-[9px] uppercase tracking-widest text-text-3 font-bold mb-1.5">{label}</div>
                <p className="text-text-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Headline A/B Testing */}
        <div className="mb-8 p-8 rounded-2xl bg-surface-1 border border-[var(--pulse-border)]">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Autonomous system</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Headline A/B Testing
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            All 5 headline variants rotate randomly for every visitor. Statistical significance required before declaring a winner — no premature optimization.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
            {[
              ['Winner logic', 'shouldDeclareWinner() requires 1,000+ impressions AND 10%+ CTR advantage over the runner-up. Both conditions must be met simultaneously.'],
              ['Serving', "pickVariantForVisitor() does a random split among non-winners. Once a winner is declared, it's always served — the experiment is closed."],
              ['Promotion', 'Winner auto-promoted as the primary title. No manual action required. Losing variants archived with their impression and CTR data.'],
              ['Reset', 'Starting a new A/B test (e.g., after a content update) resets all counts. Old experiment data is preserved in AuditEvent records.'],
            ].map(([label, text]) => (
              <div key={label} className="p-4 rounded-lg bg-surface-2 border border-[var(--pulse-border)]">
                <div className="text-[9px] uppercase tracking-widest text-text-3 font-bold mb-1.5">{label}</div>
                <p className="text-text-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Distributor */}
        <div className="mb-16 p-8 rounded-2xl bg-surface-1 border border-[var(--pulse-border)]">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Autonomous system</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Distributor
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            After the Repurposer Agent generates your LinkedIn post and Twitter thread, the Distributor posts them. No copy-pasting. No browser tabs. Triggered automatically on repurpose completion.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-[13px]">
            {[
              ['LinkedIn', 'Community Management API (UGC Posts). Publishes on behalf of the authenticated LinkedIn member or organization page.'],
              ['Twitter / X', 'v2 API with auto-threading. Long-form content splits at sentence boundaries, never mid-word. Each tweet ≤ 280 chars.'],
              ['Tracking', "Distributions collection records every post: status (draft / scheduled / published / failed), externalId, and externalUrl. Full audit trail."],
            ].map(([label, text]) => (
              <div key={label} className="p-4 rounded-lg bg-surface-2 border border-[var(--pulse-border)]">
                <div className="text-[9px] uppercase tracking-widest text-text-3 font-bold mb-1.5">{label}</div>
                <p className="text-text-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-8">
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Infrastructure</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1">
              The engine under the hood
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {INFRA_CARDS.map((c) => (
              <InfraCard key={c.title} {...c} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
