import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '../../_components/Topbar';

export const metadata = { title: 'Page · PRISM' };

type LayoutBlock = {
  blockType: string;
  id?: string;
};

type PageDoc = {
  id: number;
  title?: string;
  slug?: string;
  layout?: LayoutBlock[] | null;
  _status?: string;
  publishedAt?: string;
  author?: { id: number; name?: string; email?: string } | number | null;
  tags?: Array<{ id: number; name?: string } | number> | null;
  updatedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
};

const BLOCK_LABEL: Record<string, string> = {
  hero: 'Hero',
  content: 'Content',
  cta: 'CTA',
  features: 'Features',
  faq: 'FAQ',
};

const BLOCK_ICON: Record<string, string> = {
  hero: '🖼',
  content: '📝',
  cta: '🔗',
  features: '✨',
  faq: '❓',
};

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

async function getPage(id: string): Promise<PageDoc | null> {
  try {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: 'pages',
      id,
      depth: 0,
      overrideAccess: true,
    })) as PageDoc | null;
    return doc ?? null;
  } catch {
    return null;
  }
}

function buildBlockSummary(layout: LayoutBlock[]): string {
  if (layout.length === 0) return 'No blocks';
  const counts: Record<string, number> = {};
  for (const block of layout) {
    const label = BLOCK_LABEL[block.blockType] ?? block.blockType;
    counts[label] = (counts[label] ?? 0) + 1;
  }
  const parts = Object.entries(counts).map(([label, n]) => `${label} × ${n}`);
  return `${layout.length} block${layout.length === 1 ? '' : 's'}: ${parts.join(', ')}`;
}

export default async function PageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const page = await getPage(id);

  if (!page) notFound();

  const status = page._status ?? 'draft';
  const pillClass = PILL_MAP[status] ?? 'draft';
  const layout = page.layout ?? [];
  const blockSummary = buildBlockSummary(layout);

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Pages', href: '/dashboard/pages' },
          { label: page.title ?? 'Page' },
        ]}
        actions={
          <Link
            href={`/admin/collections/pages/${page.id}`}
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
              Page layout (Hero, CTA, etc.) is edited in the{' '}
              <Link
                href={`/admin/collections/pages/${page.id}`}
                target="_blank"
                rel="noopener"
                style={{ color: 'var(--accent-glow)' }}
              >
                admin builder
              </Link>
              .
            </span>
          </div>

          <div style={{ marginTop: 24 }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                color: 'var(--text-3)',
                marginBottom: 4,
              }}
            >
              Page URL path
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: 'var(--text-1)',
                letterSpacing: '-0.01em',
                wordBreak: 'break-all',
              }}
            >
              {page.slug ?? '/'}
            </div>
          </div>

          <div style={{ marginTop: 28 }}>
            <div className="card-section-label" style={{ marginBottom: 8 }}>
              Layout blocks
            </div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--text-3)',
                marginBottom: 14,
              }}
            >
              {blockSummary}
            </div>

            {layout.length > 0 ? (
              <ol
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {layout.map((block, i) => {
                  const label = BLOCK_LABEL[block.blockType] ?? block.blockType;
                  const icon = BLOCK_ICON[block.blockType] ?? '□';
                  return (
                    <li
                      key={block.id ?? i}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '7px 10px',
                        background: 'var(--surface-1)',
                        borderRadius: 6,
                        fontSize: 13,
                        color: 'var(--text-2)',
                        border: '1px solid var(--surface-2)',
                      }}
                    >
                      <span
                        style={{
                          width: 22,
                          textAlign: 'center',
                          fontSize: 14,
                          flexShrink: 0,
                        }}
                      >
                        {icon}
                      </span>
                      <span
                        style={{
                          color: 'var(--text-4)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 11,
                          minWidth: 20,
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}.
                      </span>
                      <span style={{ fontWeight: 500 }}>{label}</span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div
                style={{
                  padding: '20px 16px',
                  background: 'var(--surface-1)',
                  borderRadius: 8,
                  border: '1px dashed var(--surface-2)',
                  fontSize: 13,
                  color: 'var(--text-4)',
                  textAlign: 'center',
                }}
              >
                No blocks yet — add them in the{' '}
                <Link
                  href={`/admin/collections/pages/${page.id}`}
                  target="_blank"
                  rel="noopener"
                  style={{ color: 'var(--accent-glow)' }}
                >
                  admin builder
                </Link>
                .
              </div>
            )}
          </div>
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
            {page.publishedAt && (
              <div className="dash-side-row">
                <span className="dash-side-row__k">Published</span>
                <span className="dash-side-row__v">
                  {new Date(page.publishedAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">Details</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Slug</span>
              <span
                className="dash-side-row__v"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  wordBreak: 'break-all',
                }}
              >
                {page.slug ?? '/'}
              </span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Blocks</span>
              <span className="dash-side-row__v">{layout.length}</span>
            </div>
          </div>

          <div className="dash-side-section">
            <div className="card-section-label">SEO</div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Meta title</span>
              <span className="dash-side-row__v">{page.metaTitle ?? '—'}</span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Meta description</span>
              <span className="dash-side-row__v">
                {page.metaDescription
                  ? page.metaDescription.length > 60
                    ? page.metaDescription.slice(0, 60) + '…'
                    : page.metaDescription
                  : '—'}
              </span>
            </div>
            <div className="dash-side-row">
              <span className="dash-side-row__k">Edit SEO</span>
              <span className="dash-side-row__v">
                <a
                  href={`/admin/collections/pages/${page.id}`}
                  style={{ color: 'var(--accent-glow)', fontSize: 11 }}
                  target="_blank"
                  rel="noopener"
                >
                  Admin →
                </a>
              </span>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <Link href="/dashboard/pages" className="btn btn--ghost btn--sm">
              ← View all pages
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
