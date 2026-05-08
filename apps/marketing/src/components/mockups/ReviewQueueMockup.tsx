import { WindowFrame } from './WindowFrame';

interface Item {
  title: string;
  status: 'draft' | 'in_review' | 'approved' | 'published';
  reviewer?: string;
  timeAgo: string;
}

const ITEMS: Item[] = [
  { title: 'Building semantic search with pgvector', status: 'published', reviewer: 'auto', timeAgo: '2m ago' },
  { title: 'How we cut our content cycle to 3 hours', status: 'approved', reviewer: 'sasha@polaris.dev', timeAgo: '14m ago' },
  { title: 'Multi-tenant isolation: WHERE clauses, not if-statements', status: 'in_review', reviewer: 'priya@praxiom.dev', timeAgo: '38m ago' },
  { title: 'Why we built our own job queue', status: 'in_review', reviewer: 'daniel@pylon.dev', timeAgo: '1h ago' },
  { title: 'pgvector vs Algolia: a real benchmark', status: 'draft', timeAgo: '2h ago' },
];

const STATUS: Record<Item['status'], string> = {
  draft: 'bg-surface-3 text-text-3 border-[var(--pulse-border)]',
  in_review: 'bg-[rgba(245,158,11,0.12)] text-status-amber border-[rgba(245,158,11,0.30)]',
  approved: 'bg-[rgba(34,197,94,0.12)] text-status-green border-[rgba(34,197,94,0.30)]',
  published: 'bg-[var(--pulse-indigo-dim)] text-indigo border-[var(--pulse-indigo-border)]',
};

export function ReviewQueueMockup() {
  return (
    <WindowFrame title="review queue">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--pulse-border)]">
          <div className="text-[12px] font-bold text-text-1">Review Queue</div>
          <div className="text-[10px] text-text-3">5 items</div>
        </div>
        <ul className="space-y-2">
          {ITEMS.map((it) => (
            <li
              key={it.title}
              className="flex items-center gap-3 p-2.5 rounded-md bg-surface-2 border border-[var(--pulse-border)]"
            >
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-semibold text-text-1 truncate">{it.title}</div>
                <div className="text-[10px] text-text-3 mt-0.5">
                  {it.reviewer ? `${it.reviewer} · ${it.timeAgo}` : it.timeAgo}
                </div>
              </div>
              <span
                className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${STATUS[it.status]}`}
              >
                {it.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
