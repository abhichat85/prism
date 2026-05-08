// apps/marketing/src/components/sections/WhileYouSleep.tsx
interface Card { title: string; blurb: string; bullets: string[]; }

const CARDS: Card[] = [
  {
    title: 'Nightly Strategy Scan',
    blurb: 'Strategy Agent runs on pg-boss cron — default 0 6 * * * UTC, configurable per tenant.',
    bullets: [
      'Scrapes competitor URLs (cheerio · SSRF-protected)',
      'Semantic search vs. existing content (cosine < 0.55 = gap)',
      'Scores gaps: 50% novelty / 30% competitor frequency / 20% performance',
      "Generates briefs with status: 'suggested', source: 'strategy_agent'",
    ],
  },
  {
    title: 'Auto-Distribution',
    blurb: 'Distribution Agent fires the moment a post is published. Three channels in parallel.',
    bullets: [
      'LinkedIn via Community Management API (UGC Posts)',
      'Twitter/X via v2 API · auto-threaded at 280-char sentence boundaries',
      'Repurposer creates newsletter draft (subject + preheader + body)',
      'Tracked via Distributions collection — draft / scheduled / published / failed',
    ],
  },
  {
    title: 'Continuous Optimization',
    blurb: 'Headlines A/B-test themselves. Winners auto-promote. SEO drift gets surfaced.',
    bullets: [
      'All 5 headline variants rotate randomly for visitors',
      'Significance: 1000+ impressions AND 10%+ CTR advantage',
      'Winner auto-promoted as primary — no human intervention',
      'Content performance feeds back into the SEO Agent for refresh suggestions',
    ],
  },
];

export function WhileYouSleep() {
  return (
    <section className="px-6 md:px-10 py-24 bg-surface-1 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Autonomous</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-3xl">
            PRISM works while you sleep.
          </h2>
          <p className="mt-4 text-[16px] text-text-2 leading-relaxed max-w-2xl">
            Three systems run in the background, 24/7, without human input. You wake up to a queue of suggested briefs, distributed posts, and optimized headlines.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CARDS.map((c) => (
            <div key={c.title} className="p-6 rounded-xl bg-surface-2 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <span className="pulse-dot inline-block w-1.5 h-1.5 bg-status-green rounded-full" />
                <span className="text-[10px] uppercase tracking-widest text-status-green font-bold">Live · Autonomous</span>
              </div>
              <h3 className="text-[18px] font-extrabold -tracking-[0.02em] text-text-1 mb-2">{c.title}</h3>
              <p className="text-[13px] text-text-2 leading-relaxed mb-4">{c.blurb}</p>
              <ul className="space-y-2 text-[12px] text-text-3">
                {c.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-indigo shrink-0">→</span>
                    <span className="leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
