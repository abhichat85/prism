import { PhaseRow } from './components/PhaseRow';
import { Button } from '@/components/ui/Button';
import { CMS_URL } from '@/lib/constants';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About — PRISM',
  description: 'Why we built PRISM, the philosophy behind every architecture decision, and how it fits in the Praxiom suite.',
};

const PHASES = [
  { phase: 1, title: 'Foundation', description: 'Payload v3, PostgreSQL, multi-tenant architecture, API keys, Lexical editor, review workflow.' },
  { phase: 2, title: 'Content Collections', description: '6 collection types (Posts, Newsletters, Case Studies, Docs, Snippets, Pages), publishing pipeline, webhooks, ISR revalidation, full-text search.' },
  { phase: 3, title: 'AI Engine', description: '10 agents, 3 pipelines, pg-boss job queue, pgvector semantic embeddings (text-embedding-3-small), Strategy Agent cron system.' },
  { phase: 4, title: 'Distribution', description: 'Repurposer Agent, Distributor (LinkedIn + Twitter), social platform integrations, MCP server (@prism/mcp).' },
  { phase: 5, title: 'Analytics', description: 'Content performance tracking, SEO scoring pipeline, headline A/B testing infrastructure, agent telemetry.' },
  { phase: 6, title: 'Enterprise', description: 'Subdomain routing, per-tenant theming, rate limiting, immutable audit logging, HMAC webhooks, SSRF protection.' },
];

const SUITE = [
  { name: 'Praxiom', what: 'Product intelligence platform. The mothership.' },
  { name: 'Polaris', what: 'Product analytics — know what your product is doing.' },
  { name: 'Pulse', what: 'Design system — the language every product speaks.' },
  { name: 'PRISM', what: 'Content engine — the voice every product publishes with.' },
  { name: 'Pylon', what: 'Developer toolkit — the tools builders reach for.' },
  { name: 'Parallax', what: 'Infrastructure platform — the foundation it all runs on.' },
];

export default function AboutPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-4xl mx-auto">
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Our story</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
            Why we built <span className="accent">PRISM.</span>
          </h1>
          <div className="space-y-5 text-[16px] text-text-2 leading-[1.75]">
            <p>
              We were building 7 products and realized we were solving the same content problem 7 times. Every product needed a blog, docs, case studies, newsletters. Every team was using different tools, different workflows, different publishing processes. The overhead was killing us.
            </p>
            <p>
              So we built PRISM — one content engine that powers all of them. The goal wasn't to build a better CMS. It was to build a system that makes the whole question of content production disappear: you write a brief, you review the output, everything else is automatic.
            </p>
            <p>
              425+ tests. 184 commits. Built in one continuous development cycle across 6 phases. Every feature was built for a real use case on one of the seven products we were already running.
            </p>
          </div>
        </div>

        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Philosophy</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-8">
            Three principles.
          </h2>
          <div className="space-y-6">
            {[
              {
                n: '01', title: 'Specialist agents over monolithic prompts.',
                body: 'Each agent does one thing. The Writer writes. The Editor edits. The SEO Agent optimizes. No 10,000-token mega-prompt trying to do everything at once. Specialists hand off cleanly through a queue. Each one is replaceable. Each one is measurable.',
              },
              {
                n: '02', title: 'Queue-based orchestration over request-response.',
                body: "pg-boss handles sequencing, retries, and concurrency. The pipeline doesn't block your request thread. Jobs complete in the background. Failures retry automatically. The queue is the system — not a background detail.",
              },
              {
                n: '03', title: 'Row-level isolation over application-level filtering.',
                body: "Tenant security isn't an if-statement in your code. It's a WHERE clause in every SQL query — enforced at the database level, not the application level. A leaked API key can only read its own tenant's data.",
              },
            ].map((p) => (
              <div key={p.n} className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)]">
                <div className="text-[11px] font-mono text-indigo mb-2">{p.n}</div>
                <h3 className="text-[18px] font-extrabold -tracking-[0.02em] text-text-1 mb-3">{p.title}</h3>
                <p className="text-[14px] text-text-2 leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">The Praxiom Suite</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Where PRISM fits.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed mb-8">
            PRISM is one of six products in the Praxiom suite. All share the PULSE design language. All are powered by PRISM for content. All are live and in active development.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SUITE.map((s) => (
              <div key={s.name} className={`p-4 rounded-lg border flex gap-3 ${s.name === 'PRISM' ? 'bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]' : 'bg-surface-1 border-[var(--pulse-border)]'}`}>
                <div className={`w-8 h-8 rounded-md grid place-items-center text-[12px] font-extrabold shrink-0 ${s.name === 'PRISM' ? 'bg-indigo text-white' : 'bg-surface-2 text-text-2'}`}>
                  {s.name[0]}
                </div>
                <div>
                  <div className={`text-[14px] font-bold ${s.name === 'PRISM' ? 'text-indigo' : 'text-text-1'}`}>{s.name}</div>
                  <div className="text-[12px] text-text-3">{s.what}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Build timeline</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            6 phases. 184 commits. 425+ tests.
          </h2>
          <div>
            {PHASES.map((p) => <PhaseRow key={p.phase} {...p} />)}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button href={CMS_URL} size="lg">Get started free →</Button>
          <Button href="/contact" variant="ghost" size="lg">Get in touch</Button>
        </div>
      </div>
    </main>
  );
}
