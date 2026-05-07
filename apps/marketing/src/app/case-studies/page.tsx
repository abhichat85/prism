import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { prism } from '@/lib/prism-client';

export const metadata: Metadata = {
  title: 'Case Studies',
  description: 'How teams use PRISM to ship.',
};

export const revalidate = 60;

export default async function CaseStudiesIndexPage() {
  const result = await prism.caseStudies
    .list({ limit: 24, sort: '-publishedAt' })
    .catch(() => ({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }));

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-6xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Case Studies
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-12 leading-[1.05]">
          Teams that <span className="accent">shipped.</span>
        </h1>
        {result.docs.length === 0 ? (
          <p className="text-[14px] text-text-3">No case studies yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.docs.map((cs) => (
              <Link
                key={cs.id}
                href={`/case-studies/${cs.slug}`}
                className="bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-6 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3 mb-3 text-[11px] uppercase tracking-wider text-text-3">
                  {cs.client && <span>{cs.client}</span>}
                  {cs.industry && (
                    <>
                      <span>·</span>
                      <span>{cs.industry}</span>
                    </>
                  )}
                </div>
                <h2 className="text-[20px] font-bold text-text-1 -tracking-[0.015em] mb-2 group-hover:text-indigo transition-colors">
                  {cs.title}
                </h2>
                {cs.outcome && <p className="text-[13px] text-text-3 leading-relaxed">{cs.outcome}</p>}
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </LenisProvider>
  );
}
