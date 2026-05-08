import type { ReactNode } from 'react';

export function PillarSection({
  number, total = 8, title, blurb, children,
}: { number: number; total?: number; title: string; blurb: string; children?: ReactNode }) {
  return (
    <div className="py-16 border-b border-[var(--pulse-border)] last:border-0">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        <div>
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
            {String(number).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4 leading-tight">
            {title}
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed">{blurb}</p>
        </div>
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}
