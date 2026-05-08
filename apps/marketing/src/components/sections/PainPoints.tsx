// apps/marketing/src/components/sections/PainPoints.tsx
const PAINS = [
  'Manual SEO optimization', 'Content silos everywhere', 'No AI in the loop',
  'Slow publish cycles', 'One-size-fits-all CMS', 'Headless = no intelligence',
  'Tenant isolation hacks', 'Compliance afterthought',
];

export function PainPoints() {
  return (
    <section className="px-6 md:px-10 py-20 border-y border-[var(--pulse-border)] bg-surface-1">
      <div className="max-w-6xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-status-red mb-3">The problem</div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-status-red mb-3 max-w-3xl">
          The old way is broken.
        </h2>
        <p className="text-[16px] text-text-2 leading-relaxed max-w-2xl mb-10">
          Modern content teams are drowning in tools, silos, and manual work. The CMS landscape evolved for a world where AI didn&apos;t exist.
        </p>
        <div className="flex flex-wrap gap-2.5">
          {PAINS.map((p) => (
            <span key={p} className="px-4 py-2 rounded-full bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.20)] text-[13px] text-status-red font-medium">
              {p}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
