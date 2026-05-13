import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export const metadata = { title: 'Newsletters · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
  { label: 'Sent', value: 'sent' },
] as const;

type NewsletterDoc = {
  id: number;
  subject?: string;
  _status?: string;
  reviewStatus?: string;
  sentAt?: string;
  recipientCount?: number;
  author?: { id: number; name?: string; email?: string } | number | null;
  updatedAt?: string;
  publishedAt?: string;
};

async function getNewsletters(status?: string): Promise<NewsletterDoc[]> {
  try {
    const payload = await getPayload({ config });
    let whereClause = {};
    if (status === 'sent') {
      whereClause = { sentAt: { exists: true } };
    } else if (status) {
      whereClause = { _status: { equals: status } };
    }
    const result = await payload.find({
      collection: 'newsletters',
      depth: 1,
      limit: 50,
      sort: '-updatedAt',
      ...(status ? { where: whereClause } : {}),
      overrideAccess: true,
    });
    return result.docs as NewsletterDoc[];
  } catch {
    return [];
  }
}

async function getKpis() {
  try {
    const payload = await getPayload({ config });
    const [totalResult, sentResult, sentDocsResult] = await Promise.all([
      payload.find({ collection: 'newsletters', limit: 0, overrideAccess: true }),
      payload.find({
        collection: 'newsletters',
        limit: 0,
        where: { sentAt: { exists: true } },
        overrideAccess: true,
      }),
      payload.find({
        collection: 'newsletters',
        limit: 200,
        where: { sentAt: { exists: true } },
        overrideAccess: true,
      }),
    ]);
    const totalRecipients = (sentDocsResult.docs as NewsletterDoc[]).reduce(
      (sum, doc) => sum + (doc.recipientCount ?? 0),
      0,
    );
    return {
      total: totalResult.totalDocs,
      sent: sentResult.totalDocs,
      totalRecipients,
    };
  } catch {
    return { total: 0, sent: 0, totalRecipients: 0 };
  }
}

export default async function NewslettersPage({
  searchParams,
}: {
  searchParams?: Promise<{ status?: string }> | { status?: string };
}) {
  const resolvedParams =
    searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeStatus = resolvedParams.status;

  const [newsletters, kpis] = await Promise.all([getNewsletters(activeStatus), getKpis()]);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Newsletters' }]}
        title="Newsletters"
        actions={
          <a href="/admin/collections/newsletters/create" className="btn btn--primary">
            + New newsletter
          </a>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-kpis">
          <KpiCard label="Total newsletters" value={kpis.total} delta="all time" />
          <KpiCard label="Sent" value={kpis.sent} delta="dispatched" />
          <KpiCard
            label="Total recipients"
            value={kpis.totalRecipients.toLocaleString()}
            delta="across sent newsletters"
          />
        </div>

        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/newsletters?status=${chip.value}`
              : '/dashboard/newsletters';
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
                {isActive && ` · ${newsletters.length}`}
              </a>
            );
          })}
        </div>

        {newsletters.length === 0 ? (
          <div className="empty-state">
            <h3>No newsletters{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>No newsletters yet. Create your first in the admin.</p>
            <a href="/admin/collections/newsletters/create" className="btn btn--primary">
              + New newsletter
            </a>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '3fr 1.5fr 1fr 1fr 1fr' }}
            >
              <div>Subject</div>
              <div>Status</div>
              <div>Sent at</div>
              <div>Recipients</div>
              <div>Updated</div>
            </div>
            {newsletters.map((newsletter) => {
              const status = newsletter._status ?? 'draft';
              const isSent = Boolean(newsletter.sentAt);

              let pillClass = 'draft';
              if (isSent) {
                pillClass = 'approved';
              } else if (status === 'published') {
                pillClass = 'approved';
              } else if (newsletter.reviewStatus === 'in_review') {
                pillClass = 'review';
              } else if (newsletter.reviewStatus === 'approved') {
                pillClass = 'approved';
              }

              return (
                <a
                  key={newsletter.id}
                  href={`/admin/collections/newsletters/${newsletter.id}`}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '3fr 1.5fr 1fr 1fr 1fr' }}
                >
                  <div>
                    <div className="dash-table__title">
                      {newsletter.subject ?? 'Untitled'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className={`pill pill--${pillClass}`}>{status}</span>
                    {isSent && (
                      <span className="pill pill--approved">✓ Sent</span>
                    )}
                  </div>
                  <div className="dash-table__cell">
                    {newsletter.sentAt
                      ? new Date(newsletter.sentAt).toLocaleDateString()
                      : '—'}
                  </div>
                  <div className="dash-table__cell">
                    {newsletter.recipientCount != null
                      ? newsletter.recipientCount.toLocaleString()
                      : '—'}
                  </div>
                  <div className="dash-table__cell">
                    {newsletter.updatedAt
                      ? new Date(newsletter.updatedAt).toLocaleDateString()
                      : '—'}
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
