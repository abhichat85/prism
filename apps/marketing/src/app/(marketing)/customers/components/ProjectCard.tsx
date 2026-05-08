export interface ProjectCardProps {
  name: string;
  what: string;
  usage: string;
  collections?: string[];
  quote: string;
  author: string;
  role: string;
}

export function ProjectCard({ name, what, usage, collections, quote, author, role }: ProjectCardProps) {
  return (
    <div className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-indigo grid place-items-center text-[16px] font-extrabold text-white shrink-0">
          {name[0]}
        </div>
        <div>
          <div className="text-[16px] font-extrabold text-text-1">{name}</div>
          <div className="text-[12px] text-text-3">{what}</div>
        </div>
      </div>
      <p className="text-[13px] text-text-2 leading-relaxed mb-4">{usage}</p>
      {collections && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {collections.map((c) => (
            <span key={c} className="text-[10px] px-2 py-0.5 rounded bg-surface-2 border border-[var(--pulse-border)] text-text-3 font-mono">
              {c}
            </span>
          ))}
        </div>
      )}
      <blockquote className="mt-auto pt-4 border-t border-[var(--pulse-border)]">
        <p className="text-[13px] text-text-2 italic leading-relaxed mb-2">"{quote}"</p>
        <footer className="text-[11px] text-text-3">{author} · {role}</footer>
      </blockquote>
    </div>
  );
}
