import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Docs · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
] as const;

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

type DocItem = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  section?: string;
  order?: number;
  versionTag?: string;
  publishedAt?: string;
  updatedAt?: string;
};

async function getDocs(status?: string): Promise<DocItem[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'docs',
      limit: 100,
      sort: 'section',
      depth: 0,
      ...(status ? { where: { _status: { equals: status } } } : {}),
      overrideAccess: true,
    });
    return result.docs as DocItem[];
  } catch {
    return [];
  }
}

/** Group docs by section, preserving order within each group. */
function groupBySection(docs: DocItem[]): Map<string, DocItem[]> {
  const groups = new Map<string, DocItem[]>();
  for (const doc of docs) {
    const key = doc.section || 'Uncategorized';
    const list = groups.get(key) ?? [];
    list.push(doc);
    groups.set(key, list);
  }
  // Sort within each group by order field
  for (const list of groups.values()) {
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
  return groups;
}

export default async function DocsPage({
  searchParams,
}: {
  searchParams?: Promise<{ _status?: string }> | { _status?: string };
}) {
  const resolvedParams = searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeStatus = resolvedParams._status;
  const docs = await getDocs(activeStatus);
  const grouped = groupBySection(docs);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Docs' }]}
        title="Docs"
        actions={
          <Link href="/admin/collections/docs/create" className="btn btn--primary">
            + New doc
          </Link>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/docs?_status=${chip.value}`
              : '/dashboard/docs';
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
                {isActive && ` · ${docs.length}`}
              </a>
            );
          })}
        </div>

        {docs.length === 0 ? (
          <div className="empty-state">
            <h3>No docs{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>
              Create a new doc to get started with your documentation.
            </p>
            <Link href="/admin/collections/docs/create" className="btn btn--primary">
              + New doc
            </Link>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
            >
              <div>Title</div>
              <div>Section</div>
              <div>Version</div>
              <div>Status</div>
              <div>Updated</div>
            </div>
            {Array.from(grouped.entries()).map(([section, sectionDocs]) => (
              <div key={section}>
                <div
                  style={{
                    padding: '10px 16px 4px',
                    fontSize: 11,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--text-3)',
                  }}
                >
                  {section}
                </div>
                {sectionDocs.map((doc) => {
                  const status = doc._status ?? 'draft';
                  const pillClass = PILL_MAP[status] ?? 'draft';
                  return (
                    <Link
                      key={doc.id}
                      href={`/dashboard/docs/${doc.id}`}
                      className="dash-table__row"
                      style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                    >
                      <div>
                        <div className="dash-table__title">{doc.title ?? 'Untitled'}</div>
                      </div>
                      <div className="dash-table__cell">{doc.section ?? '—'}</div>
                      <div className="dash-table__cell">{doc.versionTag ?? '—'}</div>
                      <div>
                        <span className={`pill pill--${pillClass}`}>{status}</span>
                      </div>
                      <div className="dash-table__cell">
                        {doc.updatedAt
                          ? new Date(doc.updatedAt).toLocaleDateString()
                          : '—'}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
