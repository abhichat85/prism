import type { Metadata } from 'next';
import { CtaBand } from '@/components/sections/CtaBand';

export const metadata: Metadata = {
  title: 'About',
  description: 'PRISM is part of the Praxiom Suite — a family of products built for teams that ship.',
};

const PHASES = [
  { v: 'Phase 1', title: 'Foundation', body: 'Multi-tenant CMS skeleton, Tenants/Authors/Tags/Media collections, Cloudflare R2 storage, GraphQL + REST gates.' },
  { v: 'Phase 2', title: 'Content collections', body: 'Six content collections (Posts, Newsletters, Case Studies, Docs, Snippets, Pages) with publishing pipeline + signed webhooks.' },
  { v: 'Phase 3', title: 'AI engine', body: '10-agent pipeline, pgvector embeddings, pg-boss queue, content briefs and agent jobs, strategy layer.' },
  { v: 'Phase 4', title: 'Operations & security', body: 'Resend email, TOTP 2FA, immutable audit log, distributions, webhook retry queue, SSRF protection, health endpoint.' },
  { v: 'Phase 5', title: 'AI completeness', body: 'Distribution agent (LinkedIn + Twitter), multi-chunk embeddings, analytics dashboard, A/B headline testing, localization, semantic search API.' },
  { v: 'Phase 6', title: 'Consumer platform', body: '@prism/next, @prism/react, @prism/mcp, subdomain routing, per-tenant theming, sliding-window rate limiter.' },
];

export default function AboutPage() {
  return (
    <>
      <section className="px-10 pt-20 pb-12 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          About
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
          Built for teams<br />
          <span className="accent">that ship.</span>
        </h1>

        <div className="space-y-6 text-[16px] text-text-2 leading-[1.7]">
          <p>
            PRISM started as the content layer inside Praxiom — the parent product that
            unifies research, planning, and publishing for AI-first teams. We needed
            a CMS that understood agents the way modern CMSs understand humans.
            None of the existing ones did. So we built one.
          </p>
          <p>
            Today PRISM ships as the <strong className="text-text-1">P</strong> in the Praxiom Suite —
            a family of five products (Praxiom · Polaris · Pulse · Pylon · Prism) that share
            one design system, one deployment model, and one philosophy: <em>operate the
            primitives, automate the chores, ship every day.</em>
          </p>
          <p>
            Every line of PRISM is open source. Every phase ships behind a TDD-driven plan.
            Every release is signed, audited, and deployable on a free Neon tier or your own metal.
          </p>
        </div>
      </section>

      <section className="bg-surface-1 px-10 py-20 border-y border-[var(--pulse-border)]">
        <div className="max-w-3xl mx-auto">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
            Timeline
          </div>
          <h2 className="text-[36px] font-extrabold text-text-1 -tracking-[0.03em] mb-10">
            Six phases. <span className="accent">One year.</span>
          </h2>
          <div className="space-y-3">
            {PHASES.map((phase) => (
              <div key={phase.v} className="bg-surface-2 border border-[var(--pulse-border)] rounded-lg p-5">
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-indigo">{phase.v}</span>
                  <span className="text-[15px] font-bold text-text-1">{phase.title}</span>
                </div>
                <p className="text-[13px] text-text-3 leading-relaxed">{phase.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
