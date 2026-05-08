type KpiCardProps = {
  label: string;
  value: string | number;
  delta?: string;
  deltaNegative?: boolean;
  accent?: boolean;
};

/**
 * KPI tile. Used in Command and Analytics screens. Mono font for the value
 * gives the metric a system-status feel.
 */
export function KpiCard({ label, value, delta, deltaNegative, accent }: KpiCardProps) {
  return (
    <div className="kpi-card">
      <div className="kpi-card__label">{label}</div>
      <div className={`kpi-card__value ${accent ? 'kpi-card__value--accent' : ''}`}>{value}</div>
      {delta && (
        <div className={`kpi-card__delta ${deltaNegative ? 'kpi-card__delta--neg' : ''}`}>
          {delta}
        </div>
      )}
    </div>
  );
}
