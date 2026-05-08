export interface ModelRow { agent: string; provider: string; model: string; }
export function ModelTable({ rows }: { rows: ModelRow[] }) {
  return (
    <div className="rounded-xl border border-[var(--pulse-border)] overflow-hidden">
      <table className="w-full text-[12px]">
        <thead>
          <tr className="border-b border-[var(--pulse-border)] bg-surface-2">
            {['Agent', 'Provider', 'Model'].map((h) => (
              <th key={h} className="text-left px-4 py-2.5 text-[9px] uppercase tracking-widest text-text-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.agent} className="border-b border-[var(--pulse-border)] last:border-0 hover:bg-surface-2 transition-colors">
              <td className="px-4 py-2.5 font-mono text-text-1">{r.agent}</td>
              <td className="px-4 py-2.5 text-text-2">{r.provider}</td>
              <td className="px-4 py-2.5 font-mono text-indigo">{r.model}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
