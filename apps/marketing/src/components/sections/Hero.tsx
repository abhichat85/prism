import { Button } from '@/components/ui/Button';
import { DashboardMockup } from '@/components/mockups/DashboardMockup';
import { CMS_URL } from '@/lib/constants';

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute top-[10%] left-[-10%] w-[800px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(79,70,229,0.15) 0%, transparent 70%)' }}
      />
      <div className="max-w-6xl mx-auto px-6 md:px-10 pt-16 md:pt-20 pb-16 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)] text-[10px] font-bold tracking-widest uppercase text-indigo mb-7">
              <span className="pulse-dot inline-block w-1.5 h-1.5 bg-indigo rounded-full" />
              Now in beta · v1.0
            </div>
            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[1.05] -tracking-[0.035em] text-text-1 mb-6">
              The AI-native CMS that writes, optimizes, and{' '}
              <span className="accent">ships.</span>
            </h1>
            <p className="text-[17px] text-text-2 leading-relaxed max-w-xl mb-10">
              10 AI agents. One publishing pipeline. From brief to live page in under 6 seconds.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href={CMS_URL} size="lg">Get started free →</Button>
              <Button href="#agent-pipeline" variant="ghost" size="lg">See how it works</Button>
            </div>
          </div>
          <div className="relative">
            <div
              aria-hidden
              className="absolute -inset-6 rounded-2xl pointer-events-none"
              style={{ background: 'radial-gradient(ellipse, rgba(79,70,229,0.20) 0%, transparent 60%)' }}
            />
            <div className="relative">
              <DashboardMockup />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
