import { WindowFrame } from './WindowFrame';

interface Tenant {
  name: string;
  slug: string;
  posts: number;
  active?: boolean;
}

const TENANTS: Tenant[] = [
  { name: 'Praxiom', slug: 'praxiom', posts: 47, active: true },
  { name: 'Polaris', slug: 'polaris', posts: 134 },
  { name: 'Pulse', slug: 'pulse', posts: 89 },
  { name: 'Einstein Labs', slug: 'einstein', posts: 22 },
  { name: 'Pylon', slug: 'pylon', posts: 156 },
  { name: 'Parallax', slug: 'parallax', posts: 31 },
];

export function TenantSwitcherMockup() {
  return (
    <WindowFrame title="tenant switcher">
      <div className="p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-bold">
          6 isolated tenants · row-level SQL scoping
        </div>
        <ul className="space-y-1.5">
          {TENANTS.map((t) => (
            <li
              key={t.slug}
              className={`flex items-center gap-3 px-3 py-2 rounded-md border ${
                t.active
                  ? 'bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]'
                  : 'bg-surface-2 border-[var(--pulse-border)]'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-md grid place-items-center text-[11px] font-extrabold shrink-0 ${
                  t.active ? 'bg-indigo text-white' : 'bg-surface-3 text-text-2'
                }`}
              >
                {t.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-[12px] font-bold truncate ${t.active ? 'text-text-1' : 'text-text-2'}`}>
                  {t.name}
                </div>
                <div className="text-[10px] text-text-3 font-mono">{t.slug}.cms.example.com</div>
              </div>
              <div className="text-[10px] text-text-3 shrink-0">{t.posts} posts</div>
              {t.active && (
                <span className="text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-indigo text-white shrink-0">
                  active
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
