import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export const metadata = { title: 'Analytics · PRISM' };

/**
 * Analytics — performance dashboards.
 * v1: KPIs scaffold + placeholder for charts. Wires to content-performance
 * collection in a follow-up.
 */
export default function AnalyticsPage() {
  return (
    <>
      <Topbar crumbs={[{ label: 'Insights' }, { label: 'Analytics' }]} title="Analytics" />
      <div className="dash-content fade-in">
        <div className="dash-kpis">
          <KpiCard label="Subscribers" value="—" />
          <KpiCard label="Opens" value="—" />
          <KpiCard label="Click-through" value="—" />
          <KpiCard label="Velocity" value="—" />
        </div>
        <div
          className="card"
          style={{
            marginTop: 16,
            minHeight: 280,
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
            Performance charts coming in Analytics v2.
          </p>
        </div>
      </div>
    </>
  );
}
