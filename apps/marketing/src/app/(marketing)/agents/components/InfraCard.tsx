export interface InfraCardProps {
  title: string;
  body: string;
  bullets?: string[];
}

export function InfraCard({ title, body, bullets }: InfraCardProps) {
  return (
    <div className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)]">
      <h3 className="text-[16px] font-extrabold text-text-1 mb-2">{title}</h3>
      <p className="text-[13px] text-text-2 leading-relaxed mb-3">{body}</p>
      {bullets && (
        <ul className="space-y-1.5">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2 text-[12px] text-text-3">
              <span className="text-indigo shrink-0">→</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
