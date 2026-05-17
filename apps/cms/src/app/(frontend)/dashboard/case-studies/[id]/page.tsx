import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../_components/Topbar';

export const metadata = { title: 'Case Study · PRISM' };

type MetricItem = {
  id?: string;
  label?: string;
  value?: string;
  unit?: string;
};

type PostRef = { id: number; title?: string } | number;

type CaseStudyDoc = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  client?: string;
  industry?: string;
  outcome?: string;
  metrics?: MetricItem[] | null;
  testimonial?: {
    quote?: string;
    author?: string;
    role?: string;
  } | null;
  relatedPosts?: PostRef[] | null;
  publishedAt?: string;
  updatedAt?: string;
  author?: { id: number; name?: string; email?: string } | number | null;
  tags?: Array<{ id: number; name?: string } | number> | null;
  reviewStatus?: string;
};

async function getCaseStudy(id: string): Promise<CaseStudyDoc | null> {
  try {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: 'case-studies',
      id,
      depth: 1,
      overrideAccess: true,
    })) as CaseStudyDoc | null;
    return doc ?? null;
  } catch {
    return null;
  }
}

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cs = await getCaseStudy(id);

  if (!cs) notFound();

  const status = cs._status ?? 'draft';
  const pillClass = PILL_MAP[status] ?? 'draft';
  const isDraft = status === 'draft';

  const tags: Array<{ id: number; name?: string }> = (cs.tags ?? []).filter(
    (t): t is { id: number; name?: string } => typeof t === 'object',
  );

  const metrics: MetricItem[] = cs.metrics ?? [];

  const relatedPosts: Array<{ id: number; title?: string }> = (cs.relatedPosts ?? []).filter(
    (p): p is { id: number; title?: string } => typeof p === 'object',
  );

  const testimonialQuote = cs.testimonial?.quote;

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Operator' },
          { label: 'Content' },
          { label: 'Case Studies', href: '/dashboard/case-studies' },
          { label: cs.title ?? 'Case Study' },
        ]}
        actions={
          <Link
            href={`/admin/collections/case-studies/${cs.id}`}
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

          {cs.outcome && (
            <div
              style={{
                background: 'var(--surface-2)',
                border: '1px solid var(--surface-3)',
                borderRadius: 8,
                padding: '16px 20px',
                marginBottom: 24,
              }}
            >
              <div
                className="card-section-label"
                style={{ marginBottom: 8 }}
              >
                Outcome summary
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 15,
                  lineHeight: 1.6,
                  color: 'var(--text-1)',
                }}
              >
                {cs.outcome}
              </p>
            </div>
          )}

          {metrics.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div className="card-section-label" style={{ marginBottom: 10 }}>
                Metrics
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                {metrics.map((m, i) => (
                  <div
                    key={m.id ?? i}
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--surface-3)',
                      borderRadius: 8,
                      padding: '12px 18px',
                      minWidth: 120,
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 700,
                        color: 'var(--accent-glow)',
                        lineHeight: 1.2,
                      }}
                    >
                      {m.value ?? '—'}
                      {m.unit && (
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 400,
                            color: 'var(--text-3)',
                            marginLeft: 3,
                          }}
                        >
                          {m.unit}
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: 'var(--text-3)',
                        marginTop: 4,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {m.label ?? '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {testimonialQuote && (
            <div style={{ marginBottom: 24 }}>
              <div className="card-section-label" style={{ marginBottom: 10 }}>
                Testimonial
              </div>
              <blockquote
                style={{
                  margin: 0,
                  padding: '16px 20px',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--surface-3)',
                  borderLeft: '3px solid var(--accent-glow)',
                  borderRadius: 8,
                }}
              >
                <p
                  style={{
                    margin: '0 0 10px',
                    fontSize: 15,
                    lineHeight: 1.6,
                    color: 'var(--text-1)',
                    fontStyle: 'italic',
                  }}
                >
                  &ldquo;{testimonialQuote}&rdquo;
                </p>
                {(cs.testimonial?.author || cs.testimonial?.role) && (
                  <footer
                    style={{
                      fontSize: 12,
                      color: 'var(--text-3)',
                    }}
                  >
                    {cs.testimonial.author && (
                      <strong style={{ color: 'var(--text-2)' }}>
                        {cs.testimonial.author}
                      </strong>
                    )}
                    {cs.testimonial.author && cs.testimonial.role && (
                      <span> · </span>
                    )}
                    {cs.testimonial.role && <span>{cs.testimonial.role}</span>}
                  </footer>
                )}
              </blockquote>
            </div>
          )}

          <div
            style={{
              background: 'var(--surface-2)',
              border: '1px solid var(--surface-3)',
              borderRadius: 8,
              padding: '14px 18px',
              marginBottom: 24,
              fontSize: 13,
              color: 'var(--text-3)',
            }}
          >
            The <strong style={{ color: 'var(--text-2)' }}>body</strong> (rich
            text) for this case study is available in the admin panel.{' '}
            <a
              href={`/admin/collections/case-studies/${cs.id}`}
              style={{ color: 'var(--accent-glow)' }}
              target="_blank"
              rel="noopener"
            >
              Edit body in admin →
            </a>
          </div>

          {relatedPosts.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div className="card-section-label" style={{ marginBottom: 10 }}>
                Related posts
              </div>
              <ul
                style={{
                  margin: 0,
                  padding: 0,
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {relatedPosts.map((post) => (
                  <li key={post.id}>
                    <Link
                      href={`/dashboard/posts/${post.id}`}
                      style={{
                        color: 'var(--accent-glow)',
                        fontSize: 13,
                        textDecoration: 'none',
                      }}
                    >
                      {post.title ?? `Post #${post.id}`}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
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
            {cs.publishedAt && (
              <div className="dash-side-row">
                <span className="dash-side-row__k">Published</span>
                <span className="dash-side-row__v">
                  {new Date(cs.publishedAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">Details</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Client</span>
              <span className="dash-side-row__v">{cs.client ?? '—'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Industry</span>
              <span className="dash-side-row__v">{cs.industry ?? '—'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Slug</span>
              <span
                className="dash-side-row__v"
                style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}
              >
                {cs.slug ?? '—'}
              </span>
            </div>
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
              <span className="dash-side-row__k">Meta fields</span>
              <span className="dash-side-row__v">
                <a
                  href={`/admin/collections/case-studies/${cs.id}`}
                  style={{ color: 'var(--accent-glow)', fontSize: 11 }}
                  target="_blank"
                  rel="noopener"
                >
                  Edit in admin →
                </a>
              </span>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <Link href="/dashboard/case-studies" className="btn btn--ghost btn--sm">
              ← View all case studies
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
