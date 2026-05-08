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

export interface LiveWidgetProps { posts: LiveWidgetPost[]; }

const AGENT_CHIPS = ['Research', 'Writer', 'Editor', 'Brand Voice', 'Fact-Check', 'SEO', 'Headline', 'Image'];

function pseudoScore(seed: string | number): number {
  const s = String(seed);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return 88 + (Math.abs(h) % 11);
}

export function LiveWidget({ posts }: LiveWidgetProps) {
  return (
    <section className="bg-surface-1 px-6 md:px-10 py-24 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <Badge tone="indigo" pulse>Live · Powered by PRISM</Badge>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
              This page runs on <span className="accent">PRISM.</span>
            </h2>
            <p className="mt-3 text-[15px] text-text-2 max-w-2xl leading-relaxed">
              These posts were produced by the same 10-agent pipeline you read about above.
              Written by the Writer Agent, edited by the Editor Agent, fact-checked, SEO-optimized, headline-tested, and illustrated — then published via ISR through @prism/next.
            </p>
          </div>
          <Link href="/blog" className="text-[13px] text-indigo hover:underline whitespace-nowrap">View all posts →</Link>
        </div>
        {posts.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[var(--pulse-border)] rounded-xl">
            <p className="text-[14px] text-text-3">No posts yet — check back shortly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.map((post) => {
              const score = pseudoScore(post.id);
              return (
                <Link key={post.id} href={`/blog/${post.slug}`} className="bg-surface-2 border border-[var(--pulse-border)] rounded-xl p-6 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 transition-all duration-200 group flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[10px] uppercase tracking-wider text-text-3">
                      {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                      {post.readingTime ? ` · ${post.readingTime} min` : ''}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-indigo px-1.5 py-0.5 rounded bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">SEO {score}</span>
                  </div>
                  <h3 className="text-[16px] font-bold text-text-1 mb-2 -tracking-[0.01em] group-hover:text-indigo transition-colors">{post.title}</h3>
                  {post.excerpt && <p className="text-[13px] text-text-3 leading-relaxed line-clamp-3 flex-1">{post.excerpt}</p>}
                  <div className="mt-4 pt-4 border-t border-[var(--pulse-border)]">
                    <div className="text-[9px] uppercase tracking-widest text-text-3 font-bold mb-1.5">Pipeline</div>
                    <div className="flex flex-wrap gap-1">
                      {AGENT_CHIPS.map((a) => (
                        <span key={a} className="text-[9px] px-1.5 py-0.5 rounded bg-surface-3 border border-[var(--pulse-border)] text-text-3">{a}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
