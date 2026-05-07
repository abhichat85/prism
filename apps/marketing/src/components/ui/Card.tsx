import type { ReactNode } from 'react';

export interface CardProps {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
  accent?: boolean;
  className?: string;
}

export function Card({ title, children, icon, accent = false, className = '' }: CardProps) {
  const accentClass = accent ? 'border-l-2 border-l-indigo' : '';
  return (
    <div
      data-testid="card-root"
      className={`bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-5 transition-all duration-200 hover:bg-surface-2 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 ${accentClass} ${className}`}
    >
      {icon ? (
        <div className="w-9 h-9 rounded-lg bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)] grid place-items-center text-base mb-3.5">
          {icon}
        </div>
      ) : null}
      <h3 className="text-sm font-bold text-text-1 mb-1.5 tracking-tight">{title}</h3>
      <div className="text-xs text-text-3 leading-relaxed">{children}</div>
    </div>
  );
}
