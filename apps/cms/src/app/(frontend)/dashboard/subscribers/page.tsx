import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export const metadata = { title: 'Subscribers · PRISM' };

const FILTER_CHIPS = [
  { label: 'All', value: undefined },
  { label: 'Active', value: 'active' },
  { label: 'Unsubscribed', value: 'unsubscribed' },
  { label: 'Bounced', value: 'bounced' },
] as const;

const PILL_MAP: Record<string, string> = {
  active: 'approved',
  unsubscribed: 'idle',
  bounced: 'failed',
};

const SOURCE_LABELS: Record<string, string> = {
  manual: 'Manual',
  import: 'Import',
  embed: 'Embed Form',
  api: 'API',
};

type SubscriberDoc = {
  id: number;
  email?: string;
  status?: string;
  source?: string;
  bounceType?: string;
  subscribedAt?: string;
  unsubscribedAt?: string;
};

async function getSubscribers(status?: string): Promise<SubscriberDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'subscribers',
      limit: 50,
      sort: '-subscribedAt',
      ...(status ? { where: { status: { equals: status } } } : {}),
      overrideAccess: true,
    });
    return result.docs as SubscriberDoc[];
  } catch {
    return [];
  }
}

async function getKpis() {
  try {
    const payload = await getPayload({ config });
    const [totalResult, activeResult, unsubscribedResult] = await Promise.all([
      payload.find({ collection: 'subscribers', limit: 0, overrideAccess: true }),
      payload.find({
        collection: 'subscribers',
        limit: 0,
        where: { status: { equals: 'active' } },
        overrideAccess: true,
      }),
      payload.find({
        collection: 'subscribers',
        limit: 0,
        where: { status: { equals: 'unsubscribed' } },
        overrideAccess: true,
      }),
    ]);
    return {
      total: totalResult.totalDocs,
      active: activeResult.totalDocs,
      unsubscribed: unsubscribedResult.totalDocs,
    };
  } catch {
    return { total: 0, active: 0, unsubscribed: 0 };
  }
}

export default async function SubscribersPage({
  searchParams,
}: {
  searchParams?: Promise<{ status?: string }> | { status?: string };
}) {
  const resolvedParams =
    searchParams instanceof Promise ? await searchParams : (searchParams ?? {});
  const activeStatus = resolvedParams.status;

  const [subscribers, kpis] = await Promise.all([getSubscribers(activeStatus), getKpis()]);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Audience' }, { label: 'Subscribers' }]}
        title="Subscribers"
        actions={
          <a href="/admin/collections/subscribers/create" className="btn btn--ghost">
            + Add subscriber
          </a>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-kpis">
          <KpiCard label="Total subscribers" value={kpis.total} delta="all time" />
          <KpiCard label="Active" value={kpis.active} delta="receiving newsletters" />
          <KpiCard label="Unsubscribed" value={kpis.unsubscribed} delta="opted out" />
        </div>

        <div className="dash-filter-bar">
          {FILTER_CHIPS.map((chip) => {
            const href = chip.value
              ? `/dashboard/subscribers?status=${chip.value}`
              : '/dashboard/subscribers';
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
                {isActive && ` · ${subscribers.length}`}
              </a>
            );
          })}
        </div>

        {subscribers.length === 0 ? (
          <div className="empty-state">
            <h3>No subscribers{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
            <p>
              No subscribers yet. Subscribers are added via embed forms, API, or manually.
            </p>
          </div>
        ) : (
          <div className="dash-table">
            <div
              className="dash-table__head"
              style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
            >
              <div>Email</div>
              <div>Status</div>
              <div>Source</div>
              <div>Subscribed</div>
              <div>Unsubscribed</div>
            </div>
            {subscribers.map((subscriber) => {
              const status = subscriber.status ?? 'active';
              const pillClass = PILL_MAP[status] ?? 'draft';
              const sourceLabel =
                SOURCE_LABELS[subscriber.source ?? ''] ?? subscriber.source ?? '—';
              return (
                <div
                  key={subscriber.id}
                  className="dash-table__row"
                  style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>
                    <div className="dash-table__title">{subscriber.email ?? '—'}</div>
                  </div>
                  <div>
                    <span className={`pill pill--${pillClass}`}>{status}</span>
                  </div>
                  <div className="dash-table__cell">{sourceLabel}</div>
                  <div className="dash-table__cell">
                    {subscriber.subscribedAt
                      ? new Date(subscriber.subscribedAt).toLocaleDateString()
                      : '—'}
                  </div>
                  <div className="dash-table__cell">
                    {subscriber.unsubscribedAt
                      ? new Date(subscriber.unsubscribedAt).toLocaleDateString()
                      : '—'}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
