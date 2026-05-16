import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Case Studies · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
] as const;

const PILL_MAP: Record<string, string> = {
  draft: 'draft',
  published: 'approved',
};

type CaseStudyDoc = {
  id: number;
  title?: string;
  slug?: string;
  _status?: string;
  client?: string;
  industry?: string;
  outcome?: string;
  updatedAt?: string;
};

async function getCaseStudies(status?: string): Promise<CaseStudyDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'case-studies',
      limit: 50,
      sort: '-updatedAt',
      depth: 1,
      ...(status ? { where: { _status: { equals: status } } } : {}),
      overrideAccess: true,
    });
    return result.docs as CaseStudyDoc[];
  } catch {
    return [];
  }
}

export default async function CaseStudiesPage({
  searchParams,
}: {
  searchParams?: Promise<{ _status?: string }> | { _status?: string };
}) {
  const resolvedParams = searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeStatus = resolvedParams._status;
  const caseStudies = await getCaseStudies(activeStatus);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Case Studies' }]}
        title="Case Studies"
        actions={
          <Link href="/admin/collections/case-studies/create" className="btn btn--primary">
            + New case study
          </Link>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/case-studies?_status=${chip.value}`
              : '/dashboard/case-studies';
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
                {isActive && ` · ${caseStudies.length}`}
              </a>
            );
          })}
        </div>

        {caseStudies.length === 0 ? (
          <div className="empty-state">
            <h3>No case studies{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>
              Create a case study to showcase client success stories and metrics.
            </p>
            <Link href="/admin/collections/case-studies/create" className="btn btn--primary">
              + New case study
            </Link>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
            >
              <div>Title</div>
              <div>Client</div>
              <div>Industry</div>
              <div>Status</div>
              <div>Updated</div>
            </div>
            {caseStudies.map((cs) => {
              const status = cs._status ?? 'draft';
              const pillClass = PILL_MAP[status] ?? 'draft';
              return (
                <Link
                  key={cs.id}
                  href={`/dashboard/case-studies/${cs.id}`}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>
                    <div className="dash-table__title">{cs.title ?? 'Untitled'}</div>
                    {cs.outcome && (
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
                        {cs.outcome}
                      </div>
                    )}
                  </div>
                  <div className="dash-table__cell">{cs.client ?? '—'}</div>
                  <div className="dash-table__cell">{cs.industry ?? '—'}</div>
                  <div>
                    <span className={`pill pill--${pillClass}`}>{status}</span>
                  </div>
                  <div className="dash-table__cell">
                    {cs.updatedAt
                      ? new Date(cs.updatedAt).toLocaleDateString()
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
