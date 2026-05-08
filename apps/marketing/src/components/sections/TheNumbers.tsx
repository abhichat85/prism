// apps/marketing/src/components/sections/TheNumbers.tsx
interface Stat { value: string; label: string; context: string; }

const STATS: Stat[] = [
  { value: '48s', label: 'Brief to review-ready', context: 'Was 4–6 hours' },
  { value: '10', label: 'Specialized AI agents', context: 'Working in sequence' },
  { value: '6s', label: 'Publish to live page', context: 'Via ISR revalidation' },
  { value: '0', label: 'Manual SEO work', context: 'Ever again' },
  { value: '∞', label: 'Tenants with zero leakage', context: 'Row-level SQL isolation' },
  { value: '24/7', label: 'Autonomous operation', context: 'Strategy · A/B · distribution' },
  { value: '94', label: 'Avg SEO score / 100', context: 'Across all generated content' },
];

export function TheNumbers() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Quantified</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">
            The numbers.
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={`p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors ${i === 0 ? 'md:col-span-2 lg:col-span-2' : ''}`}>
              <div className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.04em] text-text-1 leading-none mb-3 tabular-nums">{s.value}</div>
              <div className="text-[13px] font-bold text-text-1 mb-1">{s.label}</div>
              <div className="text-[11px] text-text-3">{s.context}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
