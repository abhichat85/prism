export function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <div className="py-5 border-b border-[var(--pulse-border)] last:border-0">
      <div className="text-[15px] font-bold text-text-1 mb-2">{q}</div>
      <p className="text-[14px] text-text-2 leading-relaxed">{a}</p>
    </div>
  );
}
