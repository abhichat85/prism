import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Briefs · PRISM' };

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  in_review: 'In review',
  review: 'In review',
  approved: 'Approved',
  suggested: 'Suggested',
};

async function getBriefs() {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'content-briefs',
      limit: 50,
      sort: '-updatedAt',
    });
    return result.docs as Array<{
      id: string | number;
      title?: string;
      status?: string;
      updatedAt?: string;
      keywords?: { keyword: string }[];
    }>;
  } catch {
    return [];
  }
}

export default async function BriefsPage() {
  const briefs = await getBriefs();

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Briefs' }]}
        title="Content briefs"
        actions={
          <>
            <button type="button" className="btn btn--ghost">Filter</button>
            <button type="button" className="btn btn--primary">+ New brief</button>
          </>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-filter-bar">
          <button type="button" className="dash-chip is-active">All · {briefs.length}</button>
          <button type="button" className="dash-chip">Suggested</button>
          <button type="button" className="dash-chip">Drafts</button>
          <button type="button" className="dash-chip">In review</button>
          <button type="button" className="dash-chip">Approved</button>
        </div>

        {briefs.length === 0 ? (
          <div className="empty-state">
            <h3>No briefs yet</h3>
            <p>
              Configure the brief agent to start receiving suggestions, or create
              your first brief manually.
            </p>
            <button type="button" className="btn btn--primary">+ New brief</button>
          </div>
        ) : (
          <div className="dash-table">
            <div className="dash-table__head">
              <div>Title</div>
              <div>Status</div>
              <div>Author</div>
              <div>Updated</div>
            </div>
            {briefs.map((brief) => {
              const statusKey = (brief.status ?? 'draft').replace('_', '');
              const pillKey =
                statusKey === 'inreview'
                  ? 'review'
                  : (statusKey as 'draft' | 'review' | 'approved' | 'suggested');
              return (
                <Link
                  key={brief.id}
                  href={`/dashboard/briefs/${brief.id}`}
                  className="dash-table__row"
                >
                  <div>
                    <div className="dash-table__title">{brief.title ?? 'Untitled'}</div>
                    {brief.keywords && brief.keywords.length > 0 && (
                      <div className="dash-table__sub">
                        {brief.keywords.length} keyword{brief.keywords.length === 1 ? '' : 's'}
                      </div>
                    )}
                  </div>
                  <div>
                    <span className={`pill pill--${pillKey}`}>
                      {STATUS_LABELS[brief.status ?? 'draft'] ?? brief.status}
                    </span>
                  </div>
                  <div className="dash-table__cell">—</div>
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
