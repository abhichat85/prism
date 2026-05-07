import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';

export function CtaBand() {
  return (
    <section className="relative px-10 py-24 overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(79,70,229,0.18) 0%, transparent 70%)',
        }}
      />
      <div className="relative max-w-4xl mx-auto text-center">
        <h2 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-6 leading-tight">
          Start building <span className="accent">today.</span>
        </h2>
        <p className="text-[17px] text-text-2 max-w-xl mx-auto mb-10 leading-relaxed">
          Spin up a multi-tenant CMS with 10 AI agents in under five minutes.
          Free tier for solo teams. No credit card.
        </p>
        <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
          <Button href="/contact" size="lg">→ Get started free</Button>
          <Button href="/contact" variant="ghost" size="lg">Book a demo</Button>
        </div>
        <Chip state="stable">v1.0.0 — stable</Chip>
      </div>
    </section>
  );
}
