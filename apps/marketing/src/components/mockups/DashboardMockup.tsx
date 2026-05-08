import { WindowFrame } from './WindowFrame';

type PostStatus = 'published' | 'in_review' | 'draft';

interface Post {
  title: string;
  status: PostStatus;
  agent: string;
  updated: string;
}

const COLLECTIONS = [
  { name: 'Posts', count: 47, active: true },
  { name: 'Newsletters', count: 12, active: false },
  { name: 'Case Studies', count: 8, active: false },
  { name: 'Docs', count: 134, active: false },
  { name: 'Snippets', count: 22, active: false },
  { name: 'Pages', count: 9, active: false },
];

const POSTS: Post[] = [
  { title: 'Building semantic search with pgvector', status: 'published', agent: 'SEO Agent', updated: '2m ago' },
  { title: 'How we cut our content cycle from 3 weeks to 3 hours', status: 'in_review', agent: 'Editor Agent', updated: '14m ago' },
  { title: 'Multi-tenant isolation done right', status: 'draft', agent: 'Writer Agent', updated: '1h ago' },
  { title: 'Why we built our own job queue', status: 'published', agent: 'Headline Agent', updated: '3h ago' },
];

const STATUS_STYLES: Record<PostStatus, string> = {
  published: 'bg-[var(--pulse-indigo-dim)] text-indigo border-[var(--pulse-indigo-border)]',
  in_review: 'bg-[rgba(245,158,11,0.12)] text-status-amber border-[rgba(245,158,11,0.30)]',
  draft: 'bg-surface-3 text-text-3 border-[var(--pulse-border)]',
};

export function DashboardMockup() {
  return (
    <WindowFrame title="prism.app/admin">
      <div className="grid grid-cols-[180px_1fr] min-h-[380px]">
        <aside className="border-r border-[var(--pulse-border)] bg-surface-2 p-3">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 px-2">Collections</div>
          <ul className="space-y-0.5">
            {COLLECTIONS.map((c) => (
              <li
                key={c.name}
                className={`flex items-center justify-between px-2 py-1.5 rounded-md text-[12px] ${
                  c.active ? 'bg-[var(--pulse-indigo-dim)] text-indigo' : 'text-text-2 hover:bg-surface-3'
                }`}
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-[10px] text-text-3">{c.count}</span>
              </li>
            ))}
          </ul>
        </aside>
        <main className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[13px] font-bold text-text-1" aria-label="current collection: Posts">47 documents</div>
          </div>
          <div className="space-y-2">
            {POSTS.map((p) => (
              <div
                key={p.title}
                className="flex items-center gap-3 p-3 rounded-md bg-surface-2 border border-[var(--pulse-border)]"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-semibold text-text-1 truncate">{p.title}</div>
                  <div className="text-[10px] text-text-3 mt-0.5">
                    {p.agent} · {p.updated}
                  </div>
                </div>
                <span
                  className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${STATUS_STYLES[p.status]}`}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </main>
      </div>
    </WindowFrame>
  );
}
