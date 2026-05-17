import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export const metadata = { title: 'Media · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Images', value: 'images' },
  { label: 'PDFs', value: 'pdfs' },
  { label: 'AI Generated', value: 'ai' },
] as const;

type MediaDoc = {
  id: number;
  filename?: string;
  altText?: string;
  mimeType?: string;
  filesize?: number;
  width?: number;
  height?: number;
  url?: string;
  aiGenerated?: boolean;
  prompt?: string;
  model?: string;
  sizes?: {
    thumbnail?: { url?: string };
    card?: { url?: string };
    feature?: { url?: string };
    og?: { url?: string };
  };
};

function formatFileSize(bytes?: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildWhereClause(filter?: string) {
  if (filter === 'images') return { mimeType: { like: 'image/%' } };
  if (filter === 'pdfs') return { mimeType: { equals: 'application/pdf' } };
  if (filter === 'ai') return { aiGenerated: { equals: true } };
  return {};
}

async function getMediaData(filter?: string) {
  try {
    const payload = await getPayload({ config });

    const where = buildWhereClause(filter);

    const [media, totalResult, imagesResult, aiResult] = await Promise.all([
      payload.find({
        collection: 'media',
        limit: 60,
        sort: '-createdAt',
        depth: 0,
        where,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'media',
        limit: 0,
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'media',
        limit: 0,
        depth: 0,
        where: { mimeType: { like: 'image/%' } },
        overrideAccess: true,
      }),
      payload.find({
        collection: 'media',
        limit: 0,
        depth: 0,
        where: { aiGenerated: { equals: true } },
        overrideAccess: true,
      }),
    ]);

    return {
      docs: media.docs as MediaDoc[],
      total: totalResult.totalDocs,
      images: imagesResult.totalDocs,
      aiGenerated: aiResult.totalDocs,
    };
  } catch {
    return { docs: [], total: 0, images: 0, aiGenerated: 0 };
  }
}

export default async function MediaPage({
  searchParams,
}: {
  searchParams?: Promise<{ filter?: string }> | { filter?: string };
}) {
  const resolvedParams =
    searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeFilter = resolvedParams.filter;
  const { docs, total, images, aiGenerated } = await getMediaData(activeFilter);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Media' }]}
        title="Media"
        actions={
          <Link href="/admin/collections/media/create" className="btn btn--primary">
            + Upload
          </Link>
        }
      />
      <div className="dash-content fade-in">
        {/* KPI row */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
          <KpiCard label="Total files" value={total} />
          <KpiCard label="Images" value={images} />
          <KpiCard label="AI Generated" value={aiGenerated} />
        </div>

        {/* Filter chips */}
        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/media?filter=${chip.value}`
              : '/dashboard/media';
            const isActive =
              activeFilter === chip.value ||
              (chip.value === undefined && !activeFilter);
            return (
              <a
                key={chip.label}
                href={href}
                className={`dash-chip ${isActive ? 'is-active' : ''}`}
              >
                {chip.label}
                {isActive && ` · ${docs.length}`}
              </a>
            );
          })}
        </div>

        {docs.length === 0 ? (
          <div className="empty-state">
            <h3>No media{activeFilter ? ` matching "${activeFilter}"` : ' yet'}</h3>
            <p>Upload images or PDFs to use in your content.</p>
            <Link href="/admin/collections/media/create" className="btn btn--primary">
              + Upload
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 16,
            }}
          >
            {docs.map((doc) => {
              const isPdf = doc.mimeType === 'application/pdf';
              const thumbUrl = doc.sizes?.thumbnail?.url ?? doc.url;

              return (
                <Link
                  key={doc.id}
                  href={`/admin/collections/media/${doc.id}`}
                  style={{
                    display: 'block',
                    textDecoration: 'none',
                    background: 'var(--surface-1)',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    cursor: 'pointer',
                  }}
                >
                  {/* Thumbnail area */}
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 3',
                      background: 'var(--surface-2, #1a1a1a)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {isPdf ? (
                      <span style={{ fontSize: 48 }} aria-hidden>
                        📄
                      </span>
                    ) : thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={doc.altText ?? doc.filename ?? ''}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        loading="lazy"
                      />
                    ) : (
                      <span style={{ fontSize: 48 }} aria-hidden>
                        🖼️
                      </span>
                    )}
                  </div>

                  {/* Info area */}
                  <div style={{ padding: '10px 12px' }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 13,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {doc.filename ?? `Media #${doc.id}`}
                    </div>
                    {doc.altText && (
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--text-3)',
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {doc.altText}
                      </div>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        marginTop: 6,
                        fontSize: 11,
                        color: 'var(--text-4)',
                      }}
                    >
                      <span>{formatFileSize(doc.filesize)}</span>
                      {doc.aiGenerated && (
                        <span
                          className="pill pill--suggested"
                          style={{ fontSize: 9 }}
                        >
                          AI
                        </span>
                      )}
                    </div>
                    {doc.aiGenerated && doc.model && (
                      <div
                        style={{
                          fontSize: 10,
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--text-4)',
                          marginTop: 4,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {doc.model}
                      </div>
                    )}
                    {doc.aiGenerated && doc.prompt && (
                      <div
                        title={doc.prompt}
                        style={{
                          fontSize: 10,
                          color: 'var(--text-4)',
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {doc.prompt.length > 60
                          ? doc.prompt.slice(0, 60) + '…'
                          : doc.prompt}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
