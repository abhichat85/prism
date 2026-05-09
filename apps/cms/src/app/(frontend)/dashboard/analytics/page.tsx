import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export const metadata = { title: 'Analytics · PRISM' };

type PerfDoc = {
  id: string | number;
  post?: { id?: string | number; title?: string } | string | number;
  pageViews?: number;
  uniqueVisitors?: number;
  avgTimeOnPage?: number;
  bounceRate?: number;
  conversions?: number;
  measuredAt?: string;
};

async function getAnalyticsData() {
  try {
    const payload = await getPayload({ config });
    const [perf, subscribers, posts] = await Promise.all([
      payload
        .find({
          collection: 'content-performance',
          limit: 20,
          sort: '-measuredAt',
        })
        .catch(() => ({ docs: [], totalDocs: 0 })),
      payload
        .find({ collection: 'subscribers', limit: 0 })
        .catch(() => ({ totalDocs: 0 })),
      payload
        .find({ collection: 'posts', limit: 0 })
        .catch(() => ({ totalDocs: 0 })),
    ]);

    const rows = perf.docs as PerfDoc[];

    // Aggregate totals from performance records
    const totalViews = rows.reduce((sum, r) => sum + (r.pageViews ?? 0), 0);
    const totalVisitors = rows.reduce((sum, r) => sum + (r.uniqueVisitors ?? 0), 0);
    const avgBounce =
      rows.length > 0
        ? Math.round(rows.reduce((sum, r) => sum + (r.bounceRate ?? 0), 0) / rows.length)
        : null;
    const totalConversions = rows.reduce((sum, r) => sum + (r.conversions ?? 0), 0);

    return {
      subscribersTotal: subscribers.totalDocs ?? 0,
      postsTotal: posts.totalDocs ?? 0,
      totalViews,
      totalVisitors,
      avgBounce,
      totalConversions,
      recentRows: rows,
      hasData: rows.length > 0,
    };
  } catch {
    return {
      subscribersTotal: 0,
      postsTotal: 0,
      totalViews: 0,
      totalVisitors: 0,
      avgBounce: null,
      totalConversions: 0,
      recentRows: [],
      hasData: false,
    };
  }
}

function fmtNum(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export default async function AnalyticsPage() {
  const d = await getAnalyticsData();

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Insights' }, { label: 'Analytics' }]}
        title="Analytics"
        actions={
          <button type="button" className="btn btn--ghost">
            Last 30d ▾
          </button>
        }
      />
      <div className="dash-content fade-in">
        {/* KPIs */}
        <div className="dash-kpis">
          <KpiCard
            label="Subscribers"
            value={d.subscribersTotal.toLocaleString()}
            delta="total audience"
          />
          <KpiCard
            label="Page views"
            value={d.hasData ? fmtNum(d.totalViews) : '—'}
            delta={d.hasData ? 'from performance records' : 'no data yet'}
            deltaNegative={!d.hasData}
          />
          <KpiCard
            label="Unique visitors"
            value={d.hasData ? fmtNum(d.totalVisitors) : '—'}
            delta={d.hasData ? 'unique sessions' : 'no data yet'}
            deltaNegative={!d.hasData}
          />
          <KpiCard
            label="Posts published"
            value={d.postsTotal}
            delta="content catalogue"
          />
        </div>

        {/* Chart placeholder / content table */}
        {d.hasData ? (
          <>
            <div
              className="card"
              style={{
                marginTop: 16,
                marginBottom: 16,
                minHeight: 180,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div className="card-section-label" style={{ marginBottom: 4 }}>
                Performance over time
              </div>
              <p style={{ color: 'var(--text-3)', fontSize: 13 }}>
                Chart visualisation coming in Analytics v2.
              </p>
            </div>

            {/* Content performance table */}
            <div className="dash-table">
              <div
                className="dash-table__head"
                style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
              >
                <div>Post</div>
                <div>Views</div>
                <div>Visitors</div>
                <div>Bounce %</div>
                <div>Measured</div>
              </div>
              {d.recentRows.map((row) => {
                const postTitle =
                  typeof row.post === 'object' && row.post !== null
                    ? ((row.post as { title?: string }).title ?? String((row.post as { id?: string | number }).id ?? '—'))
                    : String(row.post ?? '—');
                return (
                  <div
                    key={row.id}
                    className="dash-table__row"
                    style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                  >
                    <div>
                      <div className="dash-table__title">{postTitle}</div>
                    </div>
                    <div className="dash-table__cell">{row.pageViews ?? '—'}</div>
                    <div className="dash-table__cell">{row.uniqueVisitors ?? '—'}</div>
                    <div className="dash-table__cell">
                      {row.bounceRate != null ? `${row.bounceRate}%` : '—'}
                    </div>
                    <div className="dash-table__cell">
                      {row.measuredAt
                        ? new Date(row.measuredAt).toLocaleDateString()
                        : '—'}
                    </div>
                  </div>
                );
              })}
            </div>

            {d.avgBounce !== null && (
              <div className="ai-banner" style={{ marginTop: 14 }}>
                <span className="ai-banner__dot" aria-hidden />
                <span className="ai-banner__text">
                  Average bounce rate across recent records:{' '}
                  <strong>{d.avgBounce}%</strong>.{' '}
                  {d.avgBounce > 70
                    ? 'Higher than ideal — consider improving content hooks.'
                    : 'Healthy engagement signal.'}
                </span>
              </div>
            )}
          </>
        ) : (
          <div
            className="card"
            style={{
              marginTop: 16,
              minHeight: 240,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 10,
              textAlign: 'center',
            }}
          >
            <div className="card-section-label">No performance data yet</div>
            <p style={{ color: 'var(--text-3)', fontSize: 13, maxWidth: 360 }}>
              Connect an analytics source (Plausible, GA4) and push events to the{' '}
              <code>content-performance</code> collection via the API to start seeing insights here.
            </p>
            <a
              href="/admin/collections/content-performance"
              className="btn btn--ghost"
              style={{ marginTop: 4 }}
            >
              View collection →
            </a>
          </div>
        )}
      </div>
    </>
  );
}
