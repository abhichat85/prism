import { Button } from '@/components/ui/Button';
import { EkgLine } from '@/components/layout/EkgLine';
import { CMS_URL } from '@/lib/constants';

export function CtaBand() {
  return (
    <section className="relative overflow-hidden px-6 md:px-10 py-24">
      <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at center, rgba(79,70,229,0.18) 0%, transparent 65%)' }} />
      <div className="relative max-w-4xl mx-auto text-center">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Ready when you are</div>
        <h2 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
          Start building with <span className="accent">PRISM.</span>
        </h2>
        <p className="text-[16px] text-text-2 leading-relaxed max-w-xl mx-auto mb-9">
          Brief in 30 seconds. Pipeline runs in 48. Live page in 6 more. Then it does it all again, autonomously, while you sleep.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button href={CMS_URL} size="lg">Get started free →</Button>
          <Button href="/contact" variant="outline" size="lg">Book a demo</Button>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none opacity-50">
        <EkgLine />
      </div>
    </section>
  );
}
