import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Snippets · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
] as const;

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

type SnippetDoc = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  language?: string;
  description?: string;
  tags?: Array<{ id: number; name?: string } | number> | null;
  updatedAt?: string;
};

async function getSnippets(status?: string): Promise<SnippetDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'snippets',
      limit: 50,
      sort: '-updatedAt',
      depth: 1,
      ...(status ? { where: { _status: { equals: status } } } : {}),
      overrideAccess: true,
    });
    return result.docs as SnippetDoc[];
  } catch {
    return [];
  }
}

export default async function SnippetsPage({
  searchParams,
}: {
  searchParams?: Promise<{ _status?: string }> | { _status?: string };
}) {
  const resolvedParams = searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeStatus = resolvedParams._status;
  const snippets = await getSnippets(activeStatus);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Snippets' }]}
        title="Snippets"
        actions={
          <Link href="/admin/collections/snippets/create" className="btn btn--primary">
            + New snippet
          </Link>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/snippets?_status=${chip.value}`
              : '/dashboard/snippets';
            const isActive =
              activeStatus === chip.value ||
              (chip.value === undefined && !activeStatus);
            return (
              <a
                key={chip.label}
                href={href}
                className={`dash-chip ${isActive ? 'is-active' : ''}`}
              >
                {chip.label}
                {isActive && ` · ${snippets.length}`}
              </a>
            );
          })}
        </div>

        {snippets.length === 0 ? (
          <div className="empty-state">
            <h3>No snippets{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>
              Create a reusable code snippet for embedding in posts or standalone reference.
            </p>
            <Link href="/admin/collections/snippets/create" className="btn btn--primary">
              + New snippet
            </Link>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
            >
              <div>Title</div>
              <div>Language</div>
              <div>Tags</div>
              <div>Status</div>
              <div>Updated</div>
            </div>
            {snippets.map((snippet) => {
              const status = snippet._status ?? 'draft';
              const pillClass = PILL_MAP[status] ?? 'draft';
              const tagList =
                snippet.tags
                  ?.map((t) => (typeof t === 'object' ? t.name : null))
                  .filter(Boolean) ?? [];
              const tagCount = snippet.tags?.length ?? 0;
              return (
                <Link
                  key={snippet.id}
                  href={`/dashboard/snippets/${snippet.id}`}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>
                    <div className="dash-table__title">{snippet.title ?? 'Untitled'}</div>
                    {snippet.description && (
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--text-3)',
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 400,
                        }}
                      >
                        {snippet.description}
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="pill pill--draft">{snippet.language ?? '—'}</span>
                  </div>
                  <div className="dash-table__cell">
                    {tagCount > 0
                      ? tagList.length > 0
                        ? tagList.join(', ')
                        : `${tagCount} tag${tagCount === 1 ? '' : 's'}`
                      : '—'}
                  </div>
                  <div>
                    <span className={`pill pill--${pillClass}`}>{status}</span>
                  </div>
                  <div className="dash-table__cell">
                    {snippet.updatedAt
                      ? new Date(snippet.updatedAt).toLocaleDateString()
                      : '—'}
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
