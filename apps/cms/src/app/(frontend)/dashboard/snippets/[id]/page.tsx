import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../_components/Topbar';

export const metadata = { title: 'Snippet · PRISM' };

type SnippetDoc = {
  id: number;
  title?: string;
  slug?: string;
  language?: string;
  code?: string;
  description?: string;
  tags?: Array<{ id: number; name?: string } | number> | null;
  _status?: string;
  publishedAt?: string;
  author?: { id: number; name?: string; email?: string } | number | null;
  updatedAt?: string;
};

async function getSnippet(id: string): Promise<SnippetDoc | null> {
  try {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: 'snippets',
      id,
      depth: 1,
      overrideAccess: true,
    })) as SnippetDoc | null;
    return doc ?? null;
  } catch {
    return null;
  }
}

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

export default async function SnippetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const snippet = await getSnippet(id);

  if (!snippet) notFound();

  const status = snippet._status ?? 'draft';
  const pillClass = PILL_MAP[status] ?? 'draft';

  const tags: Array<{ id: number; name?: string }> = (snippet.tags ?? []).filter(
    (t): t is { id: number; name?: string } => typeof t === 'object',
  );

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Snippets', href: '/dashboard/snippets' },
          { label: snippet.title ?? 'Snippet' },
        ]}
        actions={
          <Link
            href={`/admin/collections/snippets/${snippet.id}`}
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
          {snippet.description && (
            <p style={{ marginBottom: 20, color: 'var(--text-2)', lineHeight: 1.6 }}>
              {snippet.description}
            </p>
          )}

          {snippet.language && (
            <div style={{ marginBottom: 8 }}>
              <span className="pill pill--draft">{snippet.language}</span>
            </div>
          )}

          {snippet.code ? (
            <pre
              style={{
                background: 'var(--surface-1)',
                border: '1px solid var(--surface-3)',
                borderRadius: 8,
                padding: '16px 20px',
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                lineHeight: 1.6,
                overflowX: 'auto',
                whiteSpace: 'pre',
                color: 'var(--text-1)',
              }}
            >
              <code>{snippet.code}</code>
            </pre>
          ) : (
            <p style={{ color: 'var(--text-4)', fontStyle: 'italic' }}>
              No code yet — add it in admin
            </p>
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
            {snippet.publishedAt && (
              <div className="dash-side-row">
                <span className="dash-side-row__k">Published</span>
                <span className="dash-side-row__v">
                  {new Date(snippet.publishedAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">Details</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Language</span>
              <span className="dash-side-row__v">{snippet.language ?? '—'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Slug</span>
              <span className="dash-side-row__v">{snippet.slug ?? '—'}</span>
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
            <Link href="/dashboard/snippets" className="btn btn--ghost btn--sm">
              ← View all snippets
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
