export function SecurityCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="p-5 rounded-xl bg-surface-1 border border-[var(--pulse-border)]">
      <div className="text-[13px] font-extrabold text-text-1 mb-2">{title}</div>
      <p className="text-[12px] text-text-2 leading-relaxed">{body}</p>
    </div>
  );
}
