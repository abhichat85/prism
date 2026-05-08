import type { ReactNode } from 'react';

export interface FeatureRowProps {
  title: string;
  blurb: string;
  children?: ReactNode;
}

export function FeatureRow({ title, blurb, children }: FeatureRowProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center py-12 border-b border-[var(--pulse-border)] last:border-0">
      <div>
        <div className="text-[10px] uppercase tracking-widest text-indigo font-bold mb-2">Feature</div>
        <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.025em] text-text-1 mb-3 leading-tight">{title}</h3>
        <p className="text-[15px] text-text-2 leading-relaxed">{blurb}</p>
      </div>
      {children && <div>{children}</div>}
    </div>
  );
}
