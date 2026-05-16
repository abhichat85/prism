import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';
import { ViewsChart, type ChartDatum } from './ViewsChart';
import { PostBarChart, type PostDatum } from './PostBarChart';

export const metadata = { title: 'Analytics · PRISM' };

const RANGE_OPTIONS = [
  { label: '7d', value: '7' },
  { label: '30d', value: '30' },
  { label: '90d', value: '90' },
];

const TYPE_FILTERS = [
  { label: 'All types', value: undefined },
  { label: 'Posts', value: 'posts' },
  { label: 'Newsletters', value: 'newsletters' },
  { label: 'Case Studies', value: 'case-studies' },
  { label: 'Docs', value: 'docs' },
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

type PillarItem = { name: string; weight: number; description?: string | null };

function buildFilterHref(
  base: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
): string {
  const merged = { ...base, ...overrides };
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) {
    if (v !== undefined) params.set(k, v);
  }
  const qs = params.toString();
  return `/dashboard/analytics${qs ? `?${qs}` : ''}`;
}

const emptyResult = {
  subscribersTotal: 0,
  postsTotal: 0,
  totalViews: 0,
  totalVisitors: 0,
  avgBounce: null as number | null,
  avgTime: null as number | null,
  totalConversions: 0,
  recentRows: [] as PerfDoc[],
  chartData: [] as ChartDatum[],
  postBarData: [] as PostDatum[],
  hasData: false,
  noDataReason: undefined as string | undefined,
};

async function getAnalyticsData(days: number, typeFilter?: string, pillarFilter?: string) {
  // For non-posts content types, we have no data yet
  if (typeFilter && typeFilter !== 'posts') {
    return {
      ...emptyResult,
      hasData: false,
      noDataReason: `Analytics for ${typeFilter} content will be available once those collections are wired to performance tracking.`,
    };
  }

  try {
    const payload = await getPayload({ config });
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const where: Record<string, unknown> = { measuredAt: { greater_than: since } };
    if (typeFilter) where.contentType = { equals: typeFilter };
    if (pillarFilter) where.pillar = { equals: pillarFilter };

    const [perf, subscribers, posts] = await Promise.all([
      payload
        .find({
          collection: 'content-performance',
          limit: 100,
          sort: '-measuredAt',
          where,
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
    const avgTime = rows.length > 0
      ? Math.round(rows.reduce((sum, r) => sum + (r.avgTimeOnPage ?? 0), 0) / rows.length)
      : null;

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

    // Group by post for bar chart — top 8
    const postMap = new Map<string, PostDatum>();
    for (const r of rows) {
      const postTitle =
        typeof r.post === 'object' && r.post !== null
          ? ((r.post as { title?: string }).title ?? String((r.post as { id?: string | number }).id ?? 'Untitled'))
          : String(r.post ?? 'Untitled');
      const prev = postMap.get(postTitle) ?? { title: postTitle, views: 0, visitors: 0 };
      postMap.set(postTitle, {
        title: postTitle,
        views: prev.views + (r.pageViews ?? 0),
        visitors: prev.visitors + (r.uniqueVisitors ?? 0),
      });
    }
    const postBarData: PostDatum[] = Array.from(postMap.values())
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);

    return {
      subscribersTotal: subscribers.totalDocs ?? 0,
      postsTotal: posts.totalDocs ?? 0,
      totalViews,
      totalVisitors,
      avgBounce,
      avgTime,
      totalConversions,
      recentRows: rows.slice(0, 20),
      chartData,
      postBarData,
      hasData: rows.length > 0,
      noDataReason: undefined as string | undefined,
    };
  } catch {
    return { ...emptyResult };
  }
}

async function getStrategyPillars(): Promise<PillarItem[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'strategy', limit: 1 });
    const doc = result.docs[0] as { pillars?: PillarItem[] | null } | undefined;
    return doc?.pillars ?? [];
  } catch {
    return [];
  }
}

function fmtNum(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

function getPostId(post: PerfDoc['post']): string | number | null {
  if (post == null) return null;
  if (typeof post === 'object') return (post as { id?: string | number }).id ?? null;
  return post;
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams?: Promise<{ days?: string; pillar?: string; type?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const daysParam = resolvedParams.days ?? '30';
  const days = [7, 30, 90].includes(Number(daysParam)) ? Number(daysParam) : 30;
  const activePillar = resolvedParams.pillar;
  const activeType = resolvedParams.type;

  const currentParams: Record<string, string | undefined> = {
    days: String(days),
    pillar: activePillar,
    type: activeType,
  };

  const [d, pillars] = await Promise.all([
    getAnalyticsData(days, activeType, activePillar),
    getStrategyPillars(),
  ]);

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
                href={buildFilterHref(currentParams, { days: opt.value })}
                className={`dash-chip ${days === Number(opt.value) ? 'is-active' : ''}`}
              >
                {opt.label}
              </a>
            ))}
          </div>
        }
      />
      <div className="dash-content fade-in">
        {/* Content type filter chips */}
        <div className="dash-filter-bar">
          {TYPE_FILTERS.map((opt) => (
            <a
              key={opt.value ?? 'all'}
              href={buildFilterHref(currentParams, { type: opt.value })}
              className={`dash-chip ${activeType === opt.value || (!activeType && opt.value === undefined) ? 'is-active' : ''}`}
            >
              {opt.label}
            </a>
          ))}
        </div>

        {/* Pillar filter chips */}
        {pillars.length > 0 && (
          <div className="dash-filter-bar">
            <a
              href={buildFilterHref(currentParams, { pillar: undefined })}
              className={`dash-chip ${!activePillar ? 'is-active' : ''}`}
            >
              All pillars
            </a>
            {pillars.map((p) => (
              <a
                key={p.name}
                href={buildFilterHref(currentParams, { pillar: p.name })}
                className={`dash-chip ${activePillar === p.name ? 'is-active' : ''}`}
              >
                {p.name}
              </a>
            ))}
          </div>
        )}

        {activePillar && (
          <div className="ai-banner" style={{ marginBottom: 14 }}>
            <span className="ai-banner__dot" aria-hidden />
            <span className="ai-banner__text">
              Showing all posts — pillar-level breakdown requires content to be tagged with strategy pillars.
            </span>
          </div>
        )}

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
          <KpiCard
            label="Avg. time on page"
            value={d.hasData && d.avgTime != null ? `${d.avgTime}s` : '—'}
            delta={d.hasData ? 'seconds' : 'no data yet'}
            deltaNegative={!d.hasData}
          />
          <KpiCard
            label="Conversions"
            value={d.hasData ? fmtNum(d.totalConversions) : '—'}
            delta={d.hasData ? `last ${days}d` : 'no data yet'}
            deltaNegative={!d.hasData}
          />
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

            {d.postBarData.length > 0 && (
              <div
                className="card"
                style={{ marginTop: 0, marginBottom: 16, padding: '18px 18px 10px' }}
              >
                <div className="card-section-label" style={{ marginBottom: 12 }}>
                  Top posts by views
                </div>
                <PostBarChart data={d.postBarData} />
              </div>
            )}

            <div className="dash-table">
              <div
                className="dash-table__head"
                style={{ gridTemplateColumns: '2.5fr 1fr 1fr 1fr 1fr 1fr 1fr' }}
              >
                <div>Post</div>
                <div>Views</div>
                <div>Visitors</div>
                <div>Bounce %</div>
                <div>Avg time</div>
                <div>Conversions</div>
                <div>Measured</div>
              </div>
              {d.recentRows.map((row) => {
                const postTitle =
                  typeof row.post === 'object' && row.post !== null
                    ? ((row.post as { title?: string }).title ??
                      String((row.post as { id?: string | number }).id ?? '—'))
                    : String(row.post ?? '—');
                const postId = getPostId(row.post);
                const RowTag = postId != null ? 'a' : 'div';
                const rowProps =
                  postId != null
                    ? { href: `/admin/collections/posts/${postId}` }
                    : {};
                return (
                  <RowTag
                    key={String(row.id)}
                    className="dash-table__row"
                    style={{ gridTemplateColumns: '2.5fr 1fr 1fr 1fr 1fr 1fr 1fr' }}
                    {...rowProps}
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
                      {row.avgTimeOnPage != null ? `${Math.round(row.avgTimeOnPage)}s` : '—'}
                    </div>
                    <div className="dash-table__cell">
                      {row.conversions ?? '—'}
                    </div>
                    <div className="dash-table__cell">
                      {row.measuredAt
                        ? new Date(row.measuredAt).toLocaleDateString()
                        : '—'}
                    </div>
                  </RowTag>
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
              {d.noDataReason
                ? d.noDataReason
                : <>
                    Connect an analytics source (Plausible, GA4) and push events to the{' '}
                    <code>content-performance</code> collection via the API to start seeing insights
                    here.
                  </>
              }
            </p>
            {!d.noDataReason && (
              <a
                href="/admin/collections/content-performance"
                className="btn btn--ghost"
                style={{ marginTop: 4 }}
              >
                View collection →
              </a>
            )}
          </div>
        )}
      </div>
    </>
  );
}
