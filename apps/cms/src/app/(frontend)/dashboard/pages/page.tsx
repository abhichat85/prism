import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Pages · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
] as const;

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

type PageDoc = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  layout?: unknown[];
  updatedAt?: string;
};

async function getPages(status?: string): Promise<PageDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'pages',
      limit: 50,
      sort: '-updatedAt',
      depth: 0,
      ...(status ? { where: { _status: { equals: status } } } : {}),
      overrideAccess: true,
    });
    return result.docs as PageDoc[];
  } catch {
    return [];
  }
}

export default async function PagesPage({
  searchParams,
}: {
  searchParams?: Promise<{ _status?: string }> | { _status?: string };
}) {
  const resolvedParams = searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeStatus = resolvedParams._status;
  const pages = await getPages(activeStatus);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Pages' }]}
        title="Pages"
        actions={
          <Link href="/admin/collections/pages/create" className="btn btn--primary">
            + New page
          </Link>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/pages?_status=${chip.value}`
              : '/dashboard/pages';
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
                {isActive && ` · ${pages.length}`}
              </a>
            );
          })}
        </div>

        {pages.length === 0 ? (
          <div className="empty-state">
            <h3>No pages{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>
              Create a page to build freeform layouts from reusable blocks.
            </p>
            <Link href="/admin/collections/pages/create" className="btn btn--primary">
              + New page
            </Link>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '3fr 2fr 1fr 1fr 1fr' }}
            >
              <div>Title</div>
              <div>Slug</div>
              <div>Blocks</div>
              <div>Status</div>
              <div>Updated</div>
            </div>
            {pages.map((page) => {
              const status = page._status ?? 'draft';
              const pillClass = PILL_MAP[status] ?? 'draft';
              const blockCount = page.layout?.length ?? 0;
              return (
                <Link
                  key={page.id}
                  href={`/dashboard/pages/${page.id}`}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '3fr 2fr 1fr 1fr 1fr' }}
                >
                  <div>
                    <div className="dash-table__title">{page.title ?? 'Untitled'}</div>
                  </div>
                  <div className="dash-table__cell">
                    {page.slug ?? '—'}
                  </div>
                  <div className="dash-table__cell">
                    {blockCount > 0 ? `${blockCount} block${blockCount === 1 ? '' : 's'}` : '—'}
                  </div>
                  <div>
                    <span className={`pill pill--${pillClass}`}>{status}</span>
                  </div>
                  <div className="dash-table__cell">
                    {page.updatedAt
                      ? new Date(page.updatedAt).toLocaleDateString()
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
