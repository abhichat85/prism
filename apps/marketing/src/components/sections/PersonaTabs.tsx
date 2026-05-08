'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';

interface Persona { id: 'content' | 'devs' | 'enterprise'; tab: string; headline: string; blurb: string; bullets: string[]; ctaLabel: string; ctaHref: string; }

const PERSONAS: Persona[] = [
  {
    id: 'content', tab: 'Content Teams',
    headline: 'Your team just got 10 new specialists.',
    blurb: 'AI pipeline, review workflows, brand voice, A/B testing. Built for teams that publish daily and review everything.',
    bullets: ['10-agent content pipeline · 48s brief-to-review', '4 tone modes · per-tenant brand voice rubric', 'Review queue with publish gate · email notifications', 'Headline A/B testing with auto-winner promotion', 'Repurposer: LinkedIn + Twitter + newsletter from one post'],
    ctaLabel: 'For Content Teams →', ctaHref: '/content-teams',
  },
  {
    id: 'devs', tab: 'Developers',
    headline: 'A CMS that speaks your language.',
    blurb: 'SDK, API, architecture, MCP server, semantic search. Built for engineers who want type-safe primitives, not low-code abstractions.',
    bullets: ['@prism/core SDK · 11 resource accessors · type-safe', 'pgvector semantic search · text-embedding-3-small', 'MCP server with 6 JSON-RPC tools for Claude Desktop', 'pg-boss queue · 6 job types · configurable concurrency', '5 LLM providers · per-tenant agent config via JSON'],
    ctaLabel: 'For Developers →', ctaHref: '/developers',
  },
  {
    id: 'enterprise', tab: 'Enterprise',
    headline: 'Infrastructure, not theater.',
    blurb: 'Multi-tenant, security, audit trails, compliance. Built for engineering and product leaders who need real guarantees, not pretty dashboards.',
    bullets: ['Row-level SQL multi-tenant isolation', 'Immutable AuditEvent records · field-level diffs', 'HMAC-SHA256 signed webhooks · 3 retry attempts', 'Two API key types · prk_* read · prag_* write', 'On-prem option · SSO · dedicated support'],
    ctaLabel: 'For Enterprise →', ctaHref: '/enterprise',
  },
];

export function PersonaTabs() {
  const [active, setActive] = useState<Persona['id']>('content');
  // PERSONAS is a static non-empty constant; the find always succeeds for valid 'active' values.
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const current = (PERSONAS.find((p) => p.id === active) ?? PERSONAS[0])!;

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const idx = PERSONAS.findIndex((p) => p.id === active);
    if (e.key === 'ArrowRight') {
      const next = PERSONAS[(idx + 1) % PERSONAS.length];
      if (next) setActive(next.id);
    } else if (e.key === 'ArrowLeft') {
      const prev = PERSONAS[(idx - 1 + PERSONAS.length) % PERSONAS.length];
      if (prev) setActive(prev.id);
    }
  }, [active]);

  return (
    <section className="px-6 md:px-10 py-24 bg-surface-1 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">For your role</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">Built for how you work.</h2>
        </div>
        <div role="tablist" aria-label="Personas" className="flex flex-wrap gap-2 mb-8 justify-center" onKeyDown={handleKeyDown}>
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              id={`tab-${p.id}`}
              role="tab"
              type="button"
              aria-selected={active === p.id}
              aria-controls={`panel-${p.id}`}
              tabIndex={active === p.id ? 0 : -1}
              onClick={() => setActive(p.id)}
              className={`px-5 py-2.5 rounded-full text-[13px] font-semibold transition-colors ${active === p.id ? 'bg-indigo text-white' : 'bg-surface-2 text-text-2 border border-[var(--pulse-border)] hover:bg-surface-3'}`}
            >
              {p.tab}
            </button>
          ))}
        </div>
        <div
          id={`panel-${active}`}
          role="tabpanel"
          aria-labelledby={`tab-${active}`}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 rounded-2xl bg-surface-2 border border-[var(--pulse-border)]"
        >
          <div>
            <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.025em] text-text-1 mb-3 leading-tight">{current.headline}</h3>
            <p className="text-[15px] text-text-2 leading-relaxed mb-6">{current.blurb}</p>
            <Link href={current.ctaHref} className="inline-flex items-center px-5 py-2.5 rounded-md bg-indigo text-white text-[14px] font-bold hover:bg-indigo-hover transition-colors">{current.ctaLabel}</Link>
          </div>
          <ul className="space-y-3">
            {current.bullets.map((b) => (
              <li key={b} className="flex gap-3 p-3 rounded-md bg-surface-1 border border-[var(--pulse-border)]">
                <span className="text-indigo shrink-0">→</span>
                <span className="text-[13px] text-text-2 leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
