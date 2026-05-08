// apps/marketing/src/components/sections/ClientLogos.tsx
const LOGOS = ['Praxiom', 'Polaris', 'Pulse', 'Einstein Labs', 'Pylon', 'Parallax', 'Abhishek.dev'];

export function ClientLogos() {
  const track = [...LOGOS, ...LOGOS];
  return (
    <section className="px-6 md:px-10 py-16 bg-canvas">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-text-3">Powering content for</div>
        </div>
        <div className="marquee-pause overflow-hidden mask-fade-x">
          <div className="marquee-track flex items-center gap-12 whitespace-nowrap w-max">
            {track.map((name, i) => (
              <div key={`${name}-${i}`} className="flex items-center gap-3 text-[20px] font-extrabold -tracking-[0.025em] text-text-2 hover:text-text-1 transition-colors">
                <span className="w-8 h-8 rounded-md bg-surface-2 border border-[var(--pulse-border)] grid place-items-center text-[12px] text-indigo">{name[0]}</span>
                <span>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
