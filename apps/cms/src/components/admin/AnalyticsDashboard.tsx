'use client';

import React, { useEffect, useState } from 'react';

interface KPIs {
  totalPageViews: number;
  totalUniqueVisitors: number;
  avgTimeOnPage: number;
  avgBounceRate: number;
  totalConversions: number;
}

interface TopPost {
  id: string;
  title: string;
  slug: string;
  views: number;
  visitors: number;
}

interface AnalyticsData {
  period: { days: number; since: string };
  kpis: KPIs;
  topPosts: TopPost[];
  totalRecords: number;
}

const AnalyticsDashboard: React.FC<{ tenantId?: string }> = ({ tenantId }) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantId) {
      setError('No tenant selected');
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`/api/analytics/summary?tenantId=${tenantId}&days=${days}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        setData(json as AnalyticsData);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [tenantId, days]);

  if (loading) return <div style={{ padding: 20 }}>Loading analytics...</div>;
  if (error) return <div style={{ padding: 20, color: 'red' }}>Error: {error}</div>;
  if (!data) return null;

  return (
    <div style={{ padding: 20, fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ marginBottom: 16 }}>Content Analytics</h2>

      <div style={{ marginBottom: 16 }}>
        <label>Period: </label>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        <KPICard label="Page Views" value={data.kpis.totalPageViews.toLocaleString()} />
        <KPICard label="Unique Visitors" value={data.kpis.totalUniqueVisitors.toLocaleString()} />
        <KPICard label="Avg. Time on Page" value={`${data.kpis.avgTimeOnPage}s`} />
        <KPICard label="Bounce Rate" value={`${data.kpis.avgBounceRate}%`} />
        <KPICard label="Conversions" value={data.kpis.totalConversions.toLocaleString()} />
      </div>

      <h3>Top Posts</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
            <th style={{ padding: '8px 12px' }}>#</th>
            <th style={{ padding: '8px 12px' }}>Title</th>
            <th style={{ padding: '8px 12px' }}>Views</th>
            <th style={{ padding: '8px 12px' }}>Visitors</th>
          </tr>
        </thead>
        <tbody>
          {data.topPosts.map((post, i) => (
            <tr key={post.id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '8px 12px' }}>{i + 1}</td>
              <td style={{ padding: '8px 12px' }}>{post.title}</td>
              <td style={{ padding: '8px 12px' }}>{post.views.toLocaleString()}</td>
              <td style={{ padding: '8px 12px' }}>{post.visitors.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const KPICard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{ padding: 16, borderRadius: 8, border: '1px solid #e5e7eb', background: '#fafafa' }}>
    <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 24, fontWeight: 600 }}>{value}</div>
  </div>
);

export default AnalyticsDashboard;
