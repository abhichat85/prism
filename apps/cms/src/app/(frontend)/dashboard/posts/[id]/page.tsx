import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../_components/Topbar';
import { PostDetailClient } from './PostDetailClient';

type PostDoc = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  excerpt?: string;
  author?: { id: number; name?: string; email?: string } | number | null;
  tags?: Array<{ id: number; name?: string } | number> | null;
  publishedAt?: string;
  updatedAt?: string;
  locale?: string;
  readingTime?: number;
  translatedFrom?: { id: number; title?: string } | number | null;
  metaTitle?: string;
  metaDescription?: string;
  headlineVariants?: Array<{
    id?: string;
    title?: string;
    score?: number;
    isWinner?: boolean;
    impressions?: number;
    clicks?: number;
  }> | null;
};

async function getTenantLanguages(): Promise<string[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'tenants', limit: 1 });
    const tenant = result.docs[0] as
      | { translationLanguages?: Array<{ language: string }> }
      | undefined;
    return (tenant?.translationLanguages ?? []).map((l) => l.language).filter(Boolean);
  } catch {
    return [];
  }
}

async function getPost(id: string): Promise<PostDoc | null> {
  try {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: 'posts',
      id,
      depth: 1,
      overrideAccess: true,
    })) as PostDoc | null;
    return doc ?? null;
  } catch {
    return null;
  }
}

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, tenantLanguages] = await Promise.all([getPost(id), getTenantLanguages()]);

  if (!post) notFound();

  const status = post._status ?? 'draft';
  const pillClass = PILL_MAP[status] ?? 'draft';
  const isDraft = status === 'draft';

  const authorName =
    post.author && typeof post.author === 'object'
      ? (post.author.name ?? post.author.email ?? '—')
      : '—';

  const tags: Array<{ id: number; name?: string }> = (post.tags ?? []).filter(
    (t): t is { id: number; name?: string } => typeof t === 'object',
  );

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Posts', href: '/dashboard/posts' },
          { label: post.title ?? 'Post' },
        ]}
        actions={
          <Link
            href={`/admin/collections/posts/${post.id}`}
            className="btn btn--ghost"
            target="_blank"
            rel="noopener"
          >
            Edit in admin →
          </Link>
        }
      />

      <div className="dash-editor fade-in">
        <div className="dash-editor__main">
          {isDraft && (
            <div className="ai-banner">
              <span className="ai-banner__dot" aria-hidden />
              <span className="ai-banner__text">
                <strong>Draft</strong> · Publish when ready.
              </span>
            </div>
          )}

          <PostDetailClient
            id={post.id}
            title={post.title ?? ''}
            excerpt={post.excerpt ?? ''}
            status={status}
            isPublished={status === 'published'}
            tenantLanguages={tenantLanguages}
          />
        </div>

        <aside className="dash-editor__side">
          <div className="dash-side-section">
            <div className="card-section-label">Status</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Stage</span>
              <span className="dash-side-row__v">
                <span className={`pill pill--${pillClass}`}>{status}</span>
              </span>
            </div>
            {post.publishedAt && (
              <div className="dash-side-row">
                <span className="dash-side-row__k">Published</span>
                <span className="dash-side-row__v">
                  {new Date(post.publishedAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">Meta</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Author</span>
              <span className="dash-side-row__v">{authorName}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Locale</span>
              <span className="dash-side-row__v">{post.locale ?? 'en'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Reading time</span>
              <span className="dash-side-row__v">{post.readingTime ? `${post.readingTime} min` : '—'}</span>
            </div>
            {post.translatedFrom && typeof post.translatedFrom === 'object' && (
              <div className="dash-side-row">
                <span className="dash-side-row__k">Translated from</span>
                <span className="dash-side-row__v">
                  <a href={`/dashboard/posts/${(post.translatedFrom as { id: number; title?: string }).id}`} style={{ color: 'var(--accent-glow)' }}>
                    {(post.translatedFrom as { id: number; title?: string }).title ?? 'Source post'}
                  </a>
                </span>
              </div>
            )}
          </div>

          {tags.length > 0 && (
            <div className="dash-side-section">
              <div className="card-section-label">Tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                {tags.map((tag) => (
                  <span key={tag.id} className="pill pill--suggested" style={{ fontSize: 11 }}>
                    {tag.name ?? `#${tag.id}`}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="dash-side-section">
            <div className="card-section-label">SEO</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Meta title</span>
              <span className="dash-side-row__v">{post.metaTitle ?? '—'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Meta description</span>
              <span className="dash-side-row__v">
                {post.metaDescription
                  ? (post.metaDescription.length > 60
                      ? post.metaDescription.slice(0, 60) + '…'
                      : post.metaDescription)
                  : '—'}
              </span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Edit SEO</span>
              <span className="dash-side-row__v">
                <a href={`/admin/collections/posts/${post.id}`} style={{ color: 'var(--accent-glow)', fontSize: 11 }} target="_blank" rel="noopener">
                  Admin →
                </a>
              </span>
            </div>
          </div>

          {post.headlineVariants && post.headlineVariants.length > 0 && (
            <div className="dash-side-section">
              <div className="card-section-label">Headline variants</div>
              {post.headlineVariants.map((v, i) => (
                <div
                  key={v.id ?? i}
                  style={{
                    marginBottom: 8,
                    padding: '6px 0',
                    borderBottom: '1px solid var(--surface-2)',
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-1)',
                      lineHeight: 1.4,
                      marginBottom: 3,
                    }}
                  >
                    {v.isWinner && (
                      <span style={{ color: 'var(--success)', marginRight: 4 }}>✓</span>
                    )}
                    {v.title}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      color: 'var(--text-4)',
                      fontFamily: 'var(--font-mono)',
                      display: 'flex',
                      gap: 10,
                    }}
                  >
                    {v.score != null && <span>score: {v.score}</span>}
                    {v.impressions != null && <span>{v.impressions} impr</span>}
                    {v.clicks != null && <span>{v.clicks} clicks</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <Link href="/dashboard/posts" className="btn btn--ghost btn--sm">
              ← View all posts
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
