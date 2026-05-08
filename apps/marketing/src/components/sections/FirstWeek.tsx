// apps/marketing/src/components/sections/FirstWeek.tsx
interface Day { label: string; what: string; }

const DAYS: Day[] = [
  { label: 'Day 1', what: 'Connect your stack. Import existing content. PRISM indexes everything — semantic embeddings generated for your entire library, ready for search and internal linking.' },
  { label: 'Day 2', what: 'Submit your first brief. The full 10-agent pipeline runs end-to-end. You review and publish your first AI-generated post in under 2 minutes.' },
  { label: 'Day 3', what: "Strategy Agent delivers its first overnight scan. 3 content gaps identified, briefs auto-generated, prioritized by novelty × competitor frequency × performance. They're waiting in your queue." },
  { label: 'Day 5', what: '5 posts published. A/B headline tests collecting impressions. Distribution Agent has sent 3 newsletters and posted to LinkedIn and Twitter. SEO scores averaging 91.' },
  { label: 'Day 7', what: "You've published more content this week than last quarter. And you spent less than 30 minutes total reviewing it. The system is learning your voice, your audience, your standards." },
];

export function FirstWeek() {
  return (
    <section className="px-6 md:px-10 py-24 bg-surface-1 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">The first week</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-3xl">
            Your first week with PRISM.
          </h2>
          <p className="mt-4 text-[16px] text-text-2 leading-relaxed max-w-2xl">
            Compounding value, day by day. By the end of week one, you&apos;ve shipped more than you did all last quarter — and you spent less time doing it.
          </p>
        </div>
        <ol className="space-y-3">
          {DAYS.map((d) => (
            <li key={d.label} className="grid grid-cols-[80px_1fr] md:grid-cols-[120px_1fr] gap-4 md:gap-6 p-5 rounded-xl bg-surface-2 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors">
              <div className="text-[18px] md:text-[22px] font-extrabold -tracking-[0.025em] text-indigo">{d.label}</div>
              <p className="text-[14px] text-text-2 leading-relaxed">{d.what}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
