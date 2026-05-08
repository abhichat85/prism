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
  const result = await prism.posts.list({ where: { slug: { equals: slug } }, limit: 1 }).catch(() => null);
  const post = result?.docs[0];
  if (!post) return { title: 'Not found' };
  const p = post as unknown as Record<string, unknown>;
  return {
    title: (p.seoTitle as string | undefined) ?? post.title,
    description: (p.seoDescription as string | undefined) ?? post.excerpt ?? '',
  };
}

export const revalidate = false;

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const result = await prism.posts.list({ where: { slug: { equals: slug } }, limit: 1, depth: 1 }).catch(() => null);
  const post = result?.docs[0];
  if (!post) notFound();

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          {post.publishedAt
            ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : 'Draft'}
          {post.readingTime ? ` · ${post.readingTime} min read` : ''}
        </div>
        <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-[18px] text-text-2 leading-relaxed mb-10">{post.excerpt}</p>
        )}
        <LexicalRenderer body={(post as unknown as Record<string, unknown>).body as LexicalBody | undefined} />
      </main>
      <Footer />
    </LenisProvider>
  );
}
