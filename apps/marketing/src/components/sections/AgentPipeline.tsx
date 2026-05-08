// apps/marketing/src/components/sections/AgentPipeline.tsx
interface Step { time: string; agent: string; action: string; output: string; }

const STEPS: Step[] = [
  { time: '0:00', agent: 'You', action: 'Write a 3-line brief (or approve a Strategy Agent suggestion)', output: '"Write a blog post about semantic search. Target: developers. Tone: technical."' },
  { time: '0:03', agent: 'Research Agent', action: 'Produces findings with citations', output: '5–10 findings with claims, details, and deduplicated source list' },
  { time: '0:10', agent: 'Writer Agent', action: 'Generates publication-ready draft', output: '~1,500 words in Lexical JSON · 4 tone modes available' },
  { time: '0:18', agent: 'Editor Agent', action: 'Revises for quality', output: 'Removes redundancy, fixes passive voice · returns full changelog of edits' },
  { time: '0:22', agent: 'Brand Voice Agent', action: 'Adjusts to tenant rubric', output: 'Vocabulary and rhythm matched to the brand voice rubric' },
  { time: '0:26', agent: 'Fact-Check Agent', action: 'Validates claims against research', output: 'Flags every claim: unsupported / vague / contradicted / outdated' },
  { time: '0:30', agent: 'SEO Agent', action: 'Optimizes everything', output: 'seoTitle (70c), seoDescription (160c), slug, 3–5 internal links via pgvector' },
  { time: '0:36', agent: 'Headline Agent', action: 'Generates 5 scored variants', output: '5 styles (curiosity, data-led, how-to, question, bold) · scored 0–100 · winner auto-selected' },
  { time: '0:40', agent: 'Image Agent', action: 'Generates featured image', output: '1792×1024 via DALL-E 3 · auto-uploaded to Media collection with aiGenerated: true' },
  { time: '0:48', agent: '✅ Ready', action: 'Complete post in review queue', output: 'One click to publish. ISR pushes live in 6 seconds.' },
];

export function AgentPipeline() {
  return (
    <section id="agent-pipeline" className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">The pipeline</div>
          <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4 max-w-3xl mx-auto">
            You write a brief. PRISM does the rest.
          </h2>
          <p className="text-[16px] text-text-2 leading-relaxed max-w-2xl mx-auto">
            10 specialized agents, one orchestrated pipeline, every step audited. Here&apos;s what happens after you submit a brief — in real time.
          </p>
        </div>
        <ol className="relative">
          <div aria-hidden className="absolute left-[42px] md:left-[60px] top-4 bottom-4 w-px bg-[var(--pulse-border)]" />
          {STEPS.map((s, i) => (
            <li key={i} className="relative flex items-start gap-4 md:gap-6 py-3">
              <div className="w-[60px] md:w-[80px] shrink-0 text-right">
                <span className="text-[11px] font-mono font-bold text-indigo tabular-nums">{s.time}</span>
              </div>
              <span aria-hidden className={`relative z-10 mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${i === STEPS.length - 1 ? 'bg-status-green ring-4 ring-[rgba(34,197,94,0.20)]' : 'bg-indigo ring-4 ring-[var(--pulse-indigo-dim)]'}`} />
              <div className="flex-1 min-w-0 bg-surface-1 border border-[var(--pulse-border)] rounded-lg p-4 hover:border-[var(--pulse-indigo-border)] transition-colors">
                <div className="text-[14px] font-bold text-text-1 mb-1">{s.agent}</div>
                <div className="text-[13px] text-text-2 mb-2">{s.action}</div>
                <div className="text-[12px] text-text-3 font-mono leading-relaxed">{s.output}</div>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-12 p-6 rounded-xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <div className="grid md:grid-cols-2 gap-6 text-[14px]">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-text-3 mb-2 font-bold">The old way</div>
              <p className="text-text-2 leading-relaxed">4–6 hours across 3 people and 5 tools. Drafts in Google Docs, SEO in Surfer, design in Figma, editorial in Notion, deploy in CI.</p>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-indigo mb-2 font-bold">The PRISM way</div>
              <p className="text-text-1 leading-relaxed"><strong className="font-extrabold">48 seconds of autonomous work</strong> + your approval click. One brief in. One review out.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
