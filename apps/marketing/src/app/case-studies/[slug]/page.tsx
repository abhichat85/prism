import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { LexicalRenderer, type LexicalBody } from '@/components/content/LexicalRenderer';
import { prism } from '@/lib/prism-client';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await prism.caseStudies.list({ where: { slug: { equals: slug } }, limit: 1, depth: 1 }).catch(() => null);
  const cs = result?.docs[0];
  if (!cs) return { title: 'Not found' };
  return { title: cs.title, description: cs.outcome ?? '' };
}

export const revalidate = false;

export default async function CaseStudyDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await prism.caseStudies.list({ where: { slug: { equals: slug } }, limit: 1, depth: 1 }).catch(() => null);
  const cs = result?.docs[0];
  if (!cs) notFound();

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-4xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          {cs.client ?? 'Case Study'}
          {cs.industry ? ` · ${cs.industry}` : ''}
        </div>
        <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
          {cs.title}
        </h1>
        {cs.outcome && (
          <p className="text-[18px] text-text-2 leading-relaxed mb-10">{cs.outcome}</p>
        )}
        <LexicalRenderer body={(cs as unknown as Record<string, unknown>).body as LexicalBody | undefined} />
      </main>
      <Footer />
    </LenisProvider>
  );
}
