import type { ReactNode } from 'react';

type State = 'stable' | 'live' | 'beta' | 'idle';

const DOT: Record<State, string> = {
  stable: 'bg-status-green',
  live:   'bg-indigo pulse-dot',
  beta:   'bg-status-amber',
  idle:   'bg-text-3',
};

export interface ChipProps {
  children: ReactNode;
  state?: State;
  className?: string;
}

export function Chip({ children, state = 'idle', className = '' }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-text-2 bg-surface-2 border border-[var(--pulse-border)] ${className}`}
    >
      <span data-testid="chip-dot" className={`inline-block w-1 h-1 rounded-full ${DOT[state]}`} />
      {children}
    </span>
  );
}
