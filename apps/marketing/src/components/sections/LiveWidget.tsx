import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';

export interface LiveWidgetPost {
  id: number | string;
  slug: string;
  title: string;
  excerpt?: string;
  publishedAt?: string;
  readingTime?: number;
}

export interface LiveWidgetProps {
  posts: LiveWidgetPost[];
}

export function LiveWidget({ posts }: LiveWidgetProps) {
  return (
    <section className="bg-surface-1 px-10 py-24 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <Badge tone="indigo" pulse>Live · Powered by PRISM</Badge>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
              This page is <span className="accent">powered by PRISM.</span>
            </h2>
            <p className="mt-3 text-[15px] text-text-2 max-w-xl">
              The blog you're reading is fetched live from a PRISM tenant. Below are the latest published posts.
            </p>
          </div>
          <Link href="/blog" className="text-[13px] text-indigo hover:underline whitespace-nowrap">
            View all posts →
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[var(--pulse-border)] rounded-xl">
            <p className="text-[14px] text-text-3">No posts yet — check back shortly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="bg-surface-2 border border-[var(--pulse-border)] rounded-xl p-6 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className="text-[10px] uppercase tracking-wider text-text-3 mb-3">
                  {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                  {post.readingTime ? ` · ${post.readingTime} min read` : ''}
                </div>
                <h3 className="text-[16px] font-bold text-text-1 mb-2 -tracking-[0.01em] group-hover:text-indigo transition-colors">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="text-[13px] text-text-3 leading-relaxed line-clamp-3">{post.excerpt}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
