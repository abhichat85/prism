import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../_components/Topbar';

export const metadata = { title: 'Doc · PRISM' };

type DocDoc = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  section?: string;
  order?: number;
  versionTag?: string;
  author?: { id: number; name?: string; email?: string } | number | null;
  tags?: Array<{ id: number; name?: string } | number> | null;
  publishedAt?: string;
  updatedAt?: string;
};

async function getDoc(id: string): Promise<DocDoc | null> {
  try {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: 'docs',
      id,
      depth: 1,
      overrideAccess: true,
    })) as DocDoc | null;
    return doc ?? null;
  } catch {
    return null;
  }
}

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

export default async function DocDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const doc = await getDoc(id);

  if (!doc) notFound();

  const status = doc._status ?? 'draft';
  const pillClass = PILL_MAP[status] ?? 'draft';

  const authorName =
    doc.author && typeof doc.author === 'object'
      ? (doc.author.name ?? doc.author.email ?? '—')
      : '—';

  const tags: Array<{ id: number; name?: string }> = (doc.tags ?? []).filter(
    (t): t is { id: number; name?: string } => typeof t === 'object',
  );

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Docs', href: '/dashboard/docs' },
          { label: doc.title ?? 'Doc' },
        ]}
        actions={
          <Link
            href={`/admin/collections/docs/${doc.id}`}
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
          <div className="ai-banner">
            <span className="ai-banner__dot" aria-hidden />
            <span className="ai-banner__text">
              Rich text body is available in the{' '}
              <a
                href={`/admin/collections/docs/${doc.id}`}
                target="_blank"
                rel="noopener"
                style={{ color: 'var(--accent-glow)' }}
              >
                admin editor
              </a>
              .
            </span>
          </div>

          {(doc.section || doc.versionTag) && (
            <div
              style={{
                fontSize: 13,
                color: 'var(--text-3)',
                marginTop: 16,
                display: 'flex',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              {doc.section && (
                <span>
                  <strong>Section:</strong> {doc.section}
                </span>
              )}
              {doc.section && doc.versionTag && (
                <span style={{ color: 'var(--text-4)' }}>·</span>
              )}
              {doc.versionTag && (
                <span>
                  <strong>Version:</strong> {doc.versionTag}
                </span>
              )}
            </div>
          )}

          {doc.order != null && (
            <div
              style={{
                fontSize: 12,
                color: 'var(--text-4)',
                marginTop: 8,
              }}
            >
              Sort position within section:{' '}
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-2)' }}>
                {doc.order}
              </span>{' '}
              — controls display order in the docs sidebar.
            </div>
          )}

          {doc.title && (
            <div
              style={{
                marginTop: 24,
                padding: '16px 20px',
                background: 'var(--surface-1)',
                borderRadius: 8,
                border: '1px solid var(--surface-2)',
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--text-4)',
                  marginBottom: 8,
                }}
              >
                Title
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: 'var(--text-1)',
                  lineHeight: 1.3,
                }}
              >
                {doc.title}
              </div>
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
            {doc.publishedAt && (
              <div className="dash-side-row">
                <span className="dash-side-row__k">Published</span>
                <span className="dash-side-row__v">
                  {new Date(doc.publishedAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">Details</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Section</span>
              <span className="dash-side-row__v">{doc.section ?? '—'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Order</span>
              <span className="dash-side-row__v">
                {doc.order != null ? String(doc.order) : '—'}
              </span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Version</span>
              <span className="dash-side-row__v">{doc.versionTag ?? '—'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Slug</span>
              <span
                className="dash-side-row__v"
                style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}
              >
                {doc.slug ?? '—'}
              </span>
            </div>
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">Author</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Name</span>
              <span className="dash-side-row__v">{authorName}</span>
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

          <div style={{ marginTop: 16 }}>
            <Link href="/dashboard/docs" className="btn btn--ghost btn--sm">
              ← View all docs
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
