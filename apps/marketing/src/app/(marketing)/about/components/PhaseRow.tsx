export function PhaseRow({ phase, title, description }: { phase: number; title: string; description: string }) {
  return (
    <div className="flex gap-5 items-start py-4 border-b border-[var(--pulse-border)] last:border-0">
      <div className="w-[80px] shrink-0">
        <span className="text-[11px] font-mono font-bold text-indigo">Phase {phase}</span>
      </div>
      <div className="flex-1">
        <div className="text-[15px] font-bold text-text-1 mb-1">{title}</div>
        <p className="text-[13px] text-text-2 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
