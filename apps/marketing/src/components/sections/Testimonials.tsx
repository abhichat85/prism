interface Quote {
  quote: string;
  author: string;
  role: string;
  project: string;
}

const DEFAULT_QUOTES: Quote[] = [
  { quote: 'PRISM cut our content cycle from three weeks to three hours. The Brand Voice Agent matches our editorial standards better than half our writers — it actually reads our rubric instead of skimming it.', author: 'Sasha Reyes', role: 'Head of Content', project: 'Polaris' },
  { quote: 'Multi-tenant out of the box meant we shipped to four customer sites in a single weekend. The pgvector semantic search alone justified the migration off our previous CMS.', author: 'Daniel Kim', role: 'Engineering Lead', project: 'Pylon' },
  { quote: 'The audit log is the feature I never knew I needed until compliance asked for it. Field-level diffs, actor attribution, agent telemetry. Then it was the only feature I cared about.', author: 'Priya Shah', role: 'CTO', project: 'Praxiom' },
  { quote: 'We run every case study through the Repurposer Agent. One published case study becomes a LinkedIn post, a Twitter thread, and a newsletter draft — all in 30 seconds, all in our voice.', author: 'Marcus Chen', role: 'Studio Lead', project: 'Einstein Labs' },
  { quote: 'The Strategy Agent generates briefs while we sleep. We arrive at a prioritized content calendar every morning. We have published more in the last two months than in the prior year.', author: 'Abhishek Chatterjee', role: 'Founder', project: 'Parallax' },
];

export interface TestimonialsProps { quotes?: Quote[]; }

export function Testimonials({ quotes = DEFAULT_QUOTES }: TestimonialsProps) {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Voices</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">Teams that ship with PRISM.</h2>
          <p className="mt-3 text-[16px] text-text-2 max-w-xl leading-relaxed">Quotes from the seven projects in the suite running on PRISM today.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quotes.map((q) => (
            <blockquote key={`${q.author}-${q.project}`} className="bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-6 flex flex-col hover:border-[var(--pulse-indigo-border)] transition-colors">
              <div className="text-indigo text-[24px] leading-none mb-3 font-serif">&ldquo;</div>
              <p className="text-[14px] text-text-2 leading-relaxed flex-1 mb-5">{q.quote}</p>
              <footer className="flex items-center gap-3 pt-4 border-t border-[var(--pulse-border)]">
                <div className="w-8 h-8 rounded-md bg-indigo grid place-items-center text-[12px] font-extrabold text-white shrink-0">{q.project[0]}</div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-text-1 truncate">{q.author}</div>
                  <div className="text-[11px] text-text-3 truncate">{q.role} · {q.project}</div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
