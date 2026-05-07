import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { prism } from '@/lib/prism-client';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Posts and updates from the PRISM team.',
};

export const revalidate = 60;

export default async function BlogIndexPage() {
  const result = await prism.posts
    .list({ limit: 24, sort: '-publishedAt' })
    .catch(() => ({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }));

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-5xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Blog
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-12 leading-[1.05]">
          Posts and updates.
        </h1>
        {result.docs.length === 0 ? (
          <p className="text-[14px] text-text-3">No posts yet.</p>
        ) : (
          <div className="space-y-1">
            {result.docs.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="block py-6 border-t border-[var(--pulse-border)] hover:bg-surface-1 -mx-4 px-4 rounded-lg group transition-colors"
              >
                <div className="flex items-baseline justify-between gap-6 flex-wrap">
                  <h2 className="text-[20px] font-bold text-text-1 -tracking-[0.015em] group-hover:text-indigo transition-colors max-w-2xl">
                    {post.title}
                  </h2>
                  {post.publishedAt && (
                    <time className="text-[11px] text-text-3 uppercase tracking-wider whitespace-nowrap">
                      {new Date(post.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      {post.readingTime ? ` · ${post.readingTime} min` : ''}
                    </time>
                  )}
                </div>
                {post.excerpt && (
                  <p className="text-[14px] text-text-3 leading-relaxed max-w-3xl mt-2">
                    {post.excerpt}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </LenisProvider>
  );
}
