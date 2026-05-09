import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';
import { ViewsChart, type ChartDatum } from './ViewsChart';

export const metadata = { title: 'Analytics · PRISM' };

const RANGE_OPTIONS = [
  { label: '7d', value: '7' },
  { label: '30d', value: '30' },
  { label: '90d', value: '90' },
];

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

async function getAnalyticsData(days: number) {
  try {
    const payload = await getPayload({ config });
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const [perf, subscribers, posts] = await Promise.all([
      payload
        .find({
          collection: 'content-performance',
          limit: 100,
          sort: '-measuredAt',
          where: { measuredAt: { greater_than: since } },
        })
        .catch(() => ({ docs: [], totalDocs: 0 })),
      payload.find({ collection: 'subscribers', limit: 0 }).catch(() => ({ totalDocs: 0 })),
      payload.find({ collection: 'posts', limit: 0 }).catch(() => ({ totalDocs: 0 })),
    ]);

    const rows = perf.docs as PerfDoc[];

    const totalViews = rows.reduce((sum, r) => sum + (r.pageViews ?? 0), 0);
    const totalVisitors = rows.reduce((sum, r) => sum + (r.uniqueVisitors ?? 0), 0);
    const avgBounce =
      rows.length > 0
        ? Math.round(rows.reduce((sum, r) => sum + (r.bounceRate ?? 0), 0) / rows.length)
        : null;
    const totalConversions = rows.reduce((sum, r) => sum + (r.conversions ?? 0), 0);

    // Group by date for chart
    const dayMap = new Map<string, { views: number; visitors: number }>();
    for (const r of rows) {
      if (!r.measuredAt) continue;
      const date = new Date(r.measuredAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const prev = dayMap.get(date) ?? { views: 0, visitors: 0 };
      dayMap.set(date, {
        views: prev.views + (r.pageViews ?? 0),
        visitors: prev.visitors + (r.uniqueVisitors ?? 0),
      });
    }
    const chartData: ChartDatum[] = Array.from(dayMap.entries())
      .map(([date, vals]) => ({ date, ...vals }))
      .reverse();

    return {
      subscribersTotal: subscribers.totalDocs ?? 0,
      postsTotal: posts.totalDocs ?? 0,
      totalViews,
      totalVisitors,
      avgBounce,
      totalConversions,
      recentRows: rows.slice(0, 20),
      chartData,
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
      recentRows: [] as PerfDoc[],
      chartData: [] as ChartDatum[],
      hasData: false,
    };
  }
}

function fmtNum(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams?: { days?: string };
}) {
  const daysParam = searchParams?.days ?? '30';
  const days = [7, 30, 90].includes(Number(daysParam)) ? Number(daysParam) : 30;
  const d = await getAnalyticsData(days);

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Insights' }, { label: 'Analytics' }]}
        title="Analytics"
        actions={
          <div className="dash-filter-bar" style={{ margin: 0 }}>
            {RANGE_OPTIONS.map((opt) => (
              <a
                key={opt.value}
                href={`/dashboard/analytics?days=${opt.value}`}
                className={`dash-chip ${days === Number(opt.value) ? 'is-active' : ''}`}
              >
                {opt.label}
              </a>
            ))}
          </div>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-kpis">
          <KpiCard
            label="Subscribers"
            value={d.subscribersTotal.toLocaleString()}
            delta="total audience"
          />
          <KpiCard
            label="Page views"
            value={d.hasData ? fmtNum(d.totalViews) : '—'}
            delta={d.hasData ? `last ${days}d` : 'no data yet'}
            deltaNegative={!d.hasData}
          />
          <KpiCard
            label="Unique visitors"
            value={d.hasData ? fmtNum(d.totalVisitors) : '—'}
            delta={d.hasData ? 'unique sessions' : 'no data yet'}
            deltaNegative={!d.hasData}
          />
          <KpiCard label="Posts published" value={d.postsTotal} delta="content catalogue" />
        </div>

        {d.hasData ? (
          <>
            <div
              className="card"
              style={{ marginTop: 16, marginBottom: 16, padding: '18px 18px 10px' }}
            >
              <div className="card-section-label" style={{ marginBottom: 12 }}>
                Views &amp; visitors — last {days}d
              </div>
              <ViewsChart data={d.chartData} />
            </div>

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
                    ? ((row.post as { title?: string }).title ??
                      String((row.post as { id?: string | number }).id ?? '—'))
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
                  Average bounce rate over the last {days}d:{' '}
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
              <code>content-performance</code> collection via the API to start seeing insights
              here.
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
