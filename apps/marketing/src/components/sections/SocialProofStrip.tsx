const DEFAULT_LOGOS = ['Einstein Labs', 'Polaris', 'Pulse', 'Pylon', 'Praxiom'];

export interface SocialProofStripProps {
  logos?: string[];
}

export function SocialProofStrip({ logos = DEFAULT_LOGOS }: SocialProofStripProps) {
  return (
    <section className="px-10 py-10 border-y border-[var(--pulse-border)] bg-surface-1">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-6">
        <span className="text-[11px] uppercase tracking-widest text-text-3 whitespace-nowrap">
          Trusted by teams at
        </span>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
          {logos.map((logo) => (
            <span key={logo} className="text-[14px] font-bold text-text-2 tracking-wide">
              {logo}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
