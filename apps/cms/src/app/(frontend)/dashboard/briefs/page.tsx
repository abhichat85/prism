import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Briefs · PRISM' };

const STATUS_LABELS: Record<string, string> = {
  suggested: 'Suggested',
  approved: 'Approved',
  dismissed: 'Dismissed',
  in_progress: 'In Progress',
  completed: 'Completed',
  failed: 'Failed',
};

const PILL_MAP: Record<string, string> = {
  suggested: 'suggested',
  approved: 'approved',
  dismissed: 'dismissed',
  in_progress: 'review',
  completed: 'approved',
  failed: 'draft',
};

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Suggested', value: 'suggested' },
  { label: 'Approved', value: 'approved' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Dismissed', value: 'dismissed' },
] as const;

async function getBriefs(status?: string) {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'content-briefs',
      limit: 50,
      sort: '-updatedAt',
      ...(status ? { where: { status: { equals: status } } } : {}),
    });
    return result.docs as Array<{
      id: number;
      title?: string;
      status?: string;
      updatedAt?: string;
      keywords?: { keyword: string }[];
      source?: string;
    }>;
  } catch {
    return [];
  }
}

export default async function BriefsPage({
  searchParams,
}: {
  searchParams?: { status?: string };
}) {
  const activeStatus = searchParams?.status;
  const briefs = await getBriefs(activeStatus);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Briefs' }]}
        title="Content briefs"
        actions={
          <button type="button" className="btn btn--primary">
            + New brief
          </button>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/briefs?status=${chip.value}`
              : '/dashboard/briefs';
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
                {isActive && ` · ${briefs.length}`}
              </a>
            );
          })}
        </div>

        {briefs.length === 0 ? (
          <div className="empty-state">
            <h3>No briefs{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>
              Configure the brief agent to start receiving suggestions, or create your first
              brief manually.
            </p>
            <button type="button" className="btn btn--primary">
              + New brief
            </button>
          </div>
        ) : (
          <div className="dash-table">
            <div className="dash-table__head" style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}>
              <div>Title</div>
              <div>Status</div>
              <div>Author</div>
              <div>Keywords</div>
              <div>Updated</div>
            </div>
            {briefs.map((brief) => {
              const status = brief.status ?? 'suggested';
              const pillClass = PILL_MAP[status] ?? 'draft';
              return (
                <Link
                  key={brief.id}
                  href={`/dashboard/briefs/${brief.id}`}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>
                    <div className="dash-table__title">{brief.title ?? 'Untitled'}</div>
                  </div>
                  <div>
                    <span className={`pill pill--${pillClass}`}>
                      {STATUS_LABELS[status] ?? status}
                    </span>
                  </div>
                  <div>
                    {brief.source === 'strategy_agent' ? (
                      <span className="pill pill--suggested" style={{ fontSize: 10 }}>🤖 Agent</span>
                    ) : (
                      <span className="dash-table__cell">Manual</span>
                    )}
                  </div>
                  <div className="dash-table__cell">
                    {brief.keywords && brief.keywords.length > 0
                      ? `${brief.keywords.length} keyword${brief.keywords.length === 1 ? '' : 's'}`
                      : '—'}
                  </div>
                  <div className="dash-table__cell">
                    {brief.updatedAt
                      ? new Date(brief.updatedAt).toLocaleDateString()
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
