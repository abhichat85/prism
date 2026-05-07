import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EkgLine } from '@/components/layout/EkgLine';

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Indigo glow */}
      <div
        aria-hidden
        className="absolute top-[10%] left-[5%] w-[600px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(79,70,229,0.12) 0%, transparent 70%)' }}
      />

      <div className="max-w-6xl mx-auto px-10 pt-20 pb-16">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-indigo mb-7">
          <span className="pulse-dot inline-block w-1.5 h-1.5 bg-indigo rounded-full" />
          PRISM / AI-NATIVE CMS — V1.0
        </div>

        <h1 className="text-[clamp(3rem,7vw,5.5rem)] font-extrabold leading-[1.0] -tracking-[0.035em] text-text-1 mb-7 max-w-4xl">
          The content OS that<br />
          thinks, writes, and<br />
          <span className="accent">ships.</span>
        </h1>

        <p className="text-[17px] text-text-2 leading-relaxed max-w-xl mb-10">
          10 AI agents. Multi-tenant publishing. pgvector semantic search.
          PRISM turns your content brief into a published, distributed article — automatically.
        </p>

        <div className="flex gap-3 mb-14">
          <Button href="/contact" size="lg">→ Start building</Button>
          <Button href="/blog" variant="ghost" size="lg">Live demo</Button>
        </div>

        <div className="flex items-center gap-3 mb-14">
          <Chip state="stable">v1.0.0 — stable</Chip>
          <span className="text-[11px] text-text-3">·</span>
          <span className="text-[11px] text-text-3">10 agents · 9 pages · Vercel-ready</span>
        </div>

        <div className="grid grid-cols-3 max-w-2xl pt-10 border-t border-[var(--pulse-border)]">
          <Stat value={<>10<span className="text-indigo">×</span></>} label="AI agents per pipeline" />
          <Stat value={<span className="text-indigo">∞</span>} label="Tenants, one instance" />
          <Stat value={<>6<span className="text-indigo">s</span></>} label="Avg. publish to index" />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
        <EkgLine />
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="px-6 first:pl-0 last:pr-0 [&:not(:first-child)]:border-l border-[var(--pulse-border)]">
      <div className="text-[28px] font-extrabold -tracking-[0.03em] text-text-1">{value}</div>
      <div className="text-xs text-text-3 mt-0.5">{label}</div>
    </div>
  );
}
