interface Quote {
  quote: string;
  author: string;
  role: string;
}

const DEFAULT_QUOTES: Quote[] = [
  {
    quote:
      'PRISM cut our content production cycle from three weeks to three hours. The Brand Voice agent matches our editorial standards better than half our writers.',
    author: 'Sasha Reyes',
    role: 'Head of Content, Polaris',
  },
  {
    quote:
      'Multi-tenant out of the box meant we shipped to four customer sites in a single weekend. The semantic search alone justified the migration.',
    author: 'Daniel Kim',
    role: 'Engineering Lead, Pylon',
  },
  {
    quote:
      'The audit log is the feature I never knew I needed until compliance asked for it. Then it was the only feature I cared about.',
    author: 'Priya Shah',
    role: 'CTO, Praxiom',
  },
];

export interface TestimonialsProps {
  quotes?: Quote[];
}

export function Testimonials({ quotes = DEFAULT_QUOTES }: TestimonialsProps) {
  return (
    <section className="px-10 py-24 max-w-6xl mx-auto">
      <div className="mb-12">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Voices
        </div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
          Teams that ship with <span className="accent">PRISM.</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {quotes.map((q) => (
          <blockquote
            key={q.author}
            className="bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-6 flex flex-col"
          >
            <p className="text-[14px] text-text-2 leading-relaxed flex-1 mb-5">"{q.quote}"</p>
            <footer>
              <div className="text-[13px] font-semibold text-text-1">{q.author}</div>
              <div className="text-[11px] text-text-3">{q.role}</div>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
