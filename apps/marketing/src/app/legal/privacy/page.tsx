import type { Metadata } from 'next';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'PRISM privacy policy.',
};

export default function PrivacyPage() {
  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Legal</div>
        <h1 className="text-[clamp(2rem,5vw,3rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-4">Privacy Policy</h1>
        <p className="text-[12px] text-text-3 mb-10">Last updated: 8 May 2026.</p>

        <div className="space-y-7 text-[15px] text-text-2 leading-[1.75]">
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">What we collect</h2>
            <p>Account email, name, and the contents of any forms you submit. PRISM-hosted CMS data lives in your tenant scope and is never accessed without your authorization.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">How we use it</h2>
            <p>To provide the PRISM service, send transactional email (account, billing, security), and respond to support requests. We do not sell or share data with third-party advertisers.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Subprocessors</h2>
            <p>Vercel (hosting), Neon (Postgres), Cloudflare R2 (media storage), Resend (email delivery). Full subprocessor list available on request.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Your rights</h2>
            <p>You can export, modify, or delete your data at any time via the admin dashboard or by contacting <a href="mailto:privacy@praxiomai.xyz" className="text-indigo">privacy@praxiomai.xyz</a>.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Changes</h2>
            <p>We will notify you of material changes via email at least 30 days in advance.</p>
          </section>
        </div>
      </main>
      <Footer />
    </LenisProvider>
  );
}
