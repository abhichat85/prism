import type { Metadata } from 'next';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'PRISM terms of service.',
};

export default function TermsPage() {
  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Legal</div>
        <h1 className="text-[clamp(2rem,5vw,3rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-4">Terms of Service</h1>
        <p className="text-[12px] text-text-3 mb-10">Last updated: 8 May 2026.</p>

        <div className="space-y-7 text-[15px] text-text-2 leading-[1.75]">
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Acceptance</h2>
            <p>By creating a PRISM account, you accept these terms and the linked privacy policy.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Service</h2>
            <p>PRISM provides a multi-tenant content platform with AI agents. Service availability is targeted at 99.9% per month for paid tiers; the Starter tier is best-effort.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Acceptable use</h2>
            <p>No content that violates law, infringes third-party IP, or facilitates harm. We reserve the right to suspend accounts that repeatedly violate these terms.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Billing</h2>
            <p>Pro and Enterprise tiers are billed monthly or annually in advance. Refunds available within 14 days of an annual upgrade.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Termination</h2>
            <p>You may cancel any time. Account data is retained for 30 days after cancellation, then deleted irrevocably.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Liability</h2>
            <p>The service is provided "as is". Our maximum aggregate liability is limited to fees paid in the prior 12 months.</p>
          </section>
        </div>
      </main>
      <Footer />
    </LenisProvider>
  );
}
