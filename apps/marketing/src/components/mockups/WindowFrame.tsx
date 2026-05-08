import type { ReactNode } from 'react';

export interface WindowFrameProps {
  title: string;
  children: ReactNode;
  toolbar?: ReactNode;
  className?: string;
}

export function WindowFrame({ title, children, toolbar, className = '' }: WindowFrameProps) {
  return (
    <div className={`rounded-xl border border-[var(--pulse-border)] bg-surface-1 overflow-hidden shadow-2xl ${className}`}>
      <div className="flex items-center gap-3 px-4 h-9 bg-surface-2 border-b border-[var(--pulse-border)]">
        <div className="flex items-center gap-1.5">
          <span data-traffic-dot className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span data-traffic-dot className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span data-traffic-dot className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex-1 text-center text-[11px] font-medium text-text-3 tracking-wide">{title}</div>
        <div className="w-12">{/* spacer to balance traffic lights */}</div>
      </div>
      {toolbar && (
        <div className="px-4 py-2 bg-surface-1 border-b border-[var(--pulse-border)] text-[11px] text-text-3">
          {toolbar}
        </div>
      )}
      <div className="bg-surface-1">{children}</div>
    </div>
  );
}
