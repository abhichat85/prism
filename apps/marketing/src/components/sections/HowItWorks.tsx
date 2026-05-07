const STEPS = [
  {
    n: '01',
    title: 'Create a brief',
    body: 'Topic, audience, tone, target collection. Five fields, two minutes. Or let the Strategy agent suggest one based on competitor scraping.',
  },
  {
    n: '02',
    title: 'AI pipeline runs',
    body: '10 agents fire in sequence. Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image. Live step tracker in /admin.',
  },
  {
    n: '03',
    title: 'Review and publish',
    body: 'Approve in admin, or auto-publish based on tenant policy. The publish webhook fires ISR revalidation on consumer sites and queues distribution.',
  },
];

export function HowItWorks() {
  return (
    <section className="bg-surface-1 px-10 py-24 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
            Pipeline
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
            From brief to published, <span className="accent">in three steps.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {STEPS.map((step, i) => (
            <div key={step.n} className="relative">
              <div className="bg-surface-2 border border-[var(--pulse-border)] rounded-xl p-6 h-full">
                <div className="flex items-baseline gap-3 mb-4">
                  <div className="text-[11px] font-bold tracking-widest text-indigo">{step.n}</div>
                  <div className="flex-1 h-px bg-[var(--pulse-border)]" />
                </div>
                <h3 className="text-lg font-bold text-text-1 mb-2 -tracking-[0.01em]">{step.title}</h3>
                <p className="text-[13px] text-text-3 leading-relaxed">{step.body}</p>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  aria-hidden
                  className="hidden md:block absolute top-1/2 -right-3 w-6 h-px bg-indigo opacity-40"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
