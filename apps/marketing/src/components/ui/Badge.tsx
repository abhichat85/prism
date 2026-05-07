import type { ReactNode } from 'react';

type Tone = 'indigo' | 'green' | 'amber' | 'surface';

const TONES: Record<Tone, string> = {
  indigo:  'text-indigo bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]',
  green:   'text-status-green bg-[rgba(34,197,94,0.1)] border-[rgba(34,197,94,0.25)]',
  amber:   'text-status-amber bg-[rgba(245,158,11,0.1)] border-[rgba(245,158,11,0.25)]',
  surface: 'text-text-3 bg-surface-2 border-[var(--pulse-border)]',
};

const DOT_COLOR: Record<Tone, string> = {
  indigo:  'bg-indigo',
  green:   'bg-status-green',
  amber:   'bg-status-amber',
  surface: 'bg-text-3',
};

export interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  pulse?: boolean;
  className?: string;
}

export function Badge({ children, tone = 'indigo', pulse = false, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${TONES[tone]} ${className}`}
    >
      {pulse ? (
        <span
          data-testid="badge-dot"
          className={`pulse-dot inline-block w-1.5 h-1.5 rounded-full ${DOT_COLOR[tone]}`}
        />
      ) : null}
      <span>{children}</span>
    </span>
  );
}
