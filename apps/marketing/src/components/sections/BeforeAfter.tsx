// apps/marketing/src/components/sections/BeforeAfter.tsx
const BEFORE = [
  { step: 'Writer drafts in Google Docs', time: '2 hrs' },
  { step: 'Copy to WordPress', time: '15 min' },
  { step: 'SEO in Ahrefs/Surfer', time: '30 min' },
  { step: 'Designer creates images in Figma/Canva', time: '1 hr' },
  { step: 'Editor reviews in Notion', time: '1 hr' },
  { step: 'Dev deploys', time: '30 min' },
  { step: 'Marketer sends newsletter', time: '20 min' },
];

const AFTER = [
  { step: 'You write a 3-line brief', time: '30 sec' },
  { step: '10 agents run autonomously', time: '48 sec' },
  { step: 'You review the result', time: '3 min' },
  { step: 'One click to publish', time: '1 sec' },
  { step: 'ISR pushes live', time: '6 sec' },
  { step: 'Auto-distributed to all channels', time: 'instant' },
];

interface ColumnProps { tone: 'red' | 'indigo'; label: string; steps: { step: string; time: string }[]; total: string; }

function Column({ tone, label, steps, total }: ColumnProps) {
  const isRed = tone === 'red';
  const headerCls = isRed ? 'text-status-red' : 'text-indigo';
  const ringCls = isRed ? 'border-[rgba(239,68,68,0.20)] bg-[rgba(239,68,68,0.04)]' : 'border-[var(--pulse-indigo-border)] bg-[var(--pulse-indigo-dim)]';
  const totalCls = isRed ? 'bg-[rgba(239,68,68,0.08)] text-status-red border-[rgba(239,68,68,0.20)]' : 'bg-indigo text-white border-indigo';
  return (
    <div className={`p-6 rounded-xl border ${ringCls}`}>
      <div className={`text-[11px] uppercase tracking-widest font-bold mb-4 ${headerCls}`}>{label}</div>
      <ol className="space-y-2.5">
        {steps.map((s, i) => (
          <li key={i} className="flex items-center gap-3 px-3 py-2 rounded-md bg-surface-1 border border-[var(--pulse-border)]">
            <span className={`w-5 h-5 rounded-full grid place-items-center text-[10px] font-bold shrink-0 ${isRed ? 'bg-[rgba(239,68,68,0.12)] text-status-red' : 'bg-[var(--pulse-indigo-dim)] text-indigo'}`}>{i + 1}</span>
            <span className="text-[13px] text-text-1 flex-1">{s.step}</span>
            <span className="text-[11px] text-text-3 font-mono shrink-0">{s.time}</span>
          </li>
        ))}
      </ol>
      <div className={`mt-5 px-4 py-3 rounded-md border text-[13px] font-bold text-center ${totalCls}`}>{total}</div>
    </div>
  );
}

export function BeforeAfter() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">The comparison</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">Traditional CMS vs. PRISM.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Column tone="red" label="Without PRISM" steps={BEFORE} total="Total: 5+ hours, 3 people, 6 tools" />
          <Column tone="indigo" label="With PRISM" steps={AFTER} total="Total: 4 minutes, 1 person, 1 tool" />
        </div>
      </div>
    </section>
  );
}
