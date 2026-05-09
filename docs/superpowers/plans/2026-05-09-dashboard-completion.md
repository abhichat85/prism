# Dashboard Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete all remaining interactive and live-data gaps in the PRISM operator dashboard so every page is fully functional against real Payload CMS data.

**Architecture:** Server Components for data fetching; `'use client'` components for interactivity (modals, transitions, localStorage); Server Actions (`'use server'` + `overrideAccess: true`) for all writes; URL `searchParams` for filter state (server-compatible, no client state).

**Tech Stack:** Next.js 15 App Router, Payload CMS v3, Recharts 2.x, HTML5 `<dialog>`, CSS custom properties (Pulse design tokens).

---

## File Map

| File | Action | Purpose |
|---|---|---|
| `apps/cms/src/app/(frontend)/dashboard/briefs/page.tsx` | Modify | URL-param filter chips + filtered query |
| `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/actions.ts` | **Create** | Server actions: approve / reject / save |
| `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/BriefActions.tsx` | **Create** | Client component: action buttons with transitions |
| `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/page.tsx` | Modify | Wire BriefActions + badge IDs to page |
| `apps/cms/src/app/(frontend)/dashboard/command/page.tsx` | Modify | Live audit-events feed + real agents panel |
| `apps/cms/src/app/(frontend)/dashboard/layout.tsx` | Modify | Async layout fetching briefBadge count |
| `apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx` | Modify | Accept briefBadge prop + collapse toggle |
| `apps/cms/src/app/(frontend)/dashboard/strategy/page.tsx` | Modify | Render brandStatement via lexicalToText |
| `apps/cms/src/app/(frontend)/dashboard/analytics/ViewsChart.tsx` | **Create** | Recharts line chart (client component) |
| `apps/cms/src/app/(frontend)/dashboard/analytics/page.tsx` | Modify | Time-range filter + chart data prep + ViewsChart |
| `apps/cms/src/app/(frontend)/dashboard/agents/AgentsPageClient.tsx` | **Create** | Client grid with modal state |
| `apps/cms/src/app/(frontend)/dashboard/agents/AgentConfigModal.tsx` | **Create** | HTML5 `<dialog>` configure form |
| `apps/cms/src/app/(frontend)/dashboard/agents/actions.ts` | **Create** | saveAgentAction server action |
| `apps/cms/src/app/(frontend)/dashboard/agents/page.tsx` | Modify | Delegate rendering to AgentsPageClient |
| `apps/cms/src/app/(frontend)/dashboard/dashboard.css` | Modify | btn--sm/lg, pill variants, modal, collapse styles |

---

## Phase 1 — Brief Workflow

### Task 1: Brief List — URL-param filter chips

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/briefs/page.tsx`

- [ ] **Step 1: Read the current file first**

  Run: `cat "apps/cms/src/app/(frontend)/dashboard/briefs/page.tsx"`
  Expected: See the existing getBriefs() + chip buttons.

- [ ] **Step 2: Rewrite briefs/page.tsx with URL-param filtering**

  Replace the entire file with:

  ```tsx
  import { getPayload } from 'payload';
  import config from '@payload-config';
  import Link from 'next/link';
  import { Topbar } from '../_components/Topbar';

  export const metadata = { title: 'Briefs · PRISM' };

  const STATUS_LABELS: Record<string, string> = {
    suggested: 'Suggested',
    approved: 'Approved',
    dismissed: 'Dismissed',
    in_progress: 'In Progress',
    completed: 'Completed',
    failed: 'Failed',
  };

  const PILL_MAP: Record<string, string> = {
    suggested: 'suggested',
    approved: 'approved',
    dismissed: 'dismissed',
    in_progress: 'review',
    completed: 'approved',
    failed: 'draft',
  };

  const FILTER_CHIPS = [
    { label: 'All', value: undefined },
    { label: 'Suggested', value: 'suggested' },
    { label: 'Approved', value: 'approved' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Dismissed', value: 'dismissed' },
  ] as const;

  async function getBriefs(status?: string) {
    try {
      const payload = await getPayload({ config });
      const result = await payload.find({
        collection: 'content-briefs',
        limit: 50,
        sort: '-updatedAt',
        ...(status ? { where: { status: { equals: status } } } : {}),
      });
      return result.docs as Array<{
        id: number;
        title?: string;
        status?: string;
        updatedAt?: string;
        keywords?: { keyword: string }[];
      }>;
    } catch {
      return [];
    }
  }

  export default async function BriefsPage({
    searchParams,
  }: {
    searchParams?: { status?: string };
  }) {
    const activeStatus = searchParams?.status;
    const briefs = await getBriefs(activeStatus);

    return (
      <>
        <Topbar
          crumbs={[{ label: 'Content' }, { label: 'Briefs' }]}
          title="Content briefs"
          actions={
            <button type="button" className="btn btn--primary">
              + New brief
            </button>
          }
        />
        <div className="dash-content fade-in">
          <div className="dash-filter-bar">
            {FILTER_CHIPS.map((chip) => {
              const href = chip.value
                ? `/dashboard/briefs?status=${chip.value}`
                : '/dashboard/briefs';
              const isActive = activeStatus === chip.value ||
                (chip.value === undefined && !activeStatus);
              return (
                <a
                  key={chip.label}
                  href={href}
                  className={`dash-chip ${isActive ? 'is-active' : ''}`}
                >
                  {chip.label}
                  {isActive && ` · ${briefs.length}`}
                </a>
              );
            })}
          </div>

          {briefs.length === 0 ? (
            <div className="empty-state">
              <h3>No briefs{activeStatus ? ` with status "${activeStatus}"` : ''}</h3>
              <p>
                Configure the brief agent to start receiving suggestions, or create
                your first brief manually.
              </p>
              <button type="button" className="btn btn--primary">+ New brief</button>
            </div>
          ) : (
            <div className="dash-table">
              <div className="dash-table__head">
                <div>Title</div>
                <div>Status</div>
                <div>Keywords</div>
                <div>Updated</div>
              </div>
              {briefs.map((brief) => {
                const status = brief.status ?? 'suggested';
                const pillClass = PILL_MAP[status] ?? 'draft';
                return (
                  <Link
                    key={brief.id}
                    href={`/dashboard/briefs/${brief.id}`}
                    className="dash-table__row"
                  >
                    <div>
                      <div className="dash-table__title">{brief.title ?? 'Untitled'}</div>
                    </div>
                    <div>
                      <span className={`pill pill--${pillClass}`}>
                        {STATUS_LABELS[status] ?? status}
                      </span>
                    </div>
                    <div className="dash-table__cell">
                      {brief.keywords && brief.keywords.length > 0
                        ? `${brief.keywords.length} keyword${brief.keywords.length === 1 ? '' : 's'}`
                        : '—'}
                    </div>
                    <div className="dash-table__cell">
                      {brief.updatedAt
                        ? new Date(brief.updatedAt).toLocaleDateString()
                        : '—'}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </>
    );
  }
  ```

- [ ] **Step 3: Verify build compiles**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No errors (or only pre-existing ones).

- [ ] **Step 4: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/briefs/page.tsx"
  git commit -m "feat(briefs): URL-param filter chips with real status filtering"
  ```

---

### Task 2: Brief detail — server actions

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/actions.ts`

- [ ] **Step 1: Create the server actions file**

  ```typescript
  // apps/cms/src/app/(frontend)/dashboard/briefs/[id]/actions.ts
  'use server';

  import { getPayload } from 'payload';
  import config from '@payload-config';
  import { revalidatePath } from 'next/cache';

  export async function approveBriefAction(id: number): Promise<void> {
    const payload = await getPayload({ config });
    await payload.update({
      collection: 'content-briefs',
      id,
      data: { status: 'approved' },
      overrideAccess: true,
    });
    revalidatePath('/dashboard/briefs');
    revalidatePath(`/dashboard/briefs/${id}`);
  }

  export async function rejectBriefAction(id: number): Promise<void> {
    const payload = await getPayload({ config });
    await payload.update({
      collection: 'content-briefs',
      id,
      data: { status: 'dismissed' },
      overrideAccess: true,
    });
    revalidatePath('/dashboard/briefs');
    revalidatePath(`/dashboard/briefs/${id}`);
  }

  export async function saveBriefAction(
    id: number,
    data: { title?: string; topic?: string; targetAudience?: string },
  ): Promise<void> {
    const payload = await getPayload({ config });
    await payload.update({
      collection: 'content-briefs',
      id,
      data,
      overrideAccess: true,
    });
    revalidatePath(`/dashboard/briefs/${id}`);
  }
  ```

- [ ] **Step 2: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/briefs/[id]/actions.ts"
  git commit -m "feat(briefs): approve / reject / save server actions"
  ```

---

### Task 3: Brief detail — interactive action buttons

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/BriefActions.tsx`
- Modify: `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/page.tsx`

- [ ] **Step 1: Create BriefActions client component**

  ```tsx
  // apps/cms/src/app/(frontend)/dashboard/briefs/[id]/BriefActions.tsx
  'use client';

  import { useTransition } from 'react';
  import { approveBriefAction, rejectBriefAction } from './actions';

  export function BriefActions({
    id,
    status,
  }: {
    id: number;
    status: string;
  }) {
    const [isPending, startTransition] = useTransition();

    const approve = () => startTransition(() => approveBriefAction(id));
    const reject = () => startTransition(() => rejectBriefAction(id));

    const canApprove = status !== 'approved' && status !== 'in_progress' && status !== 'completed';
    const canReject = status !== 'dismissed';

    return (
      <>
        {canReject && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={reject}
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? '…' : 'Reject'}
          </button>
        )}
        {canApprove && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={approve}
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? 'Saving…' : 'Approve & assign'}
          </button>
        )}
      </>
    );
  }
  ```

- [ ] **Step 2: Update brief detail page to use BriefActions**

  In `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/page.tsx`, replace the `Topbar` `actions` prop and the import of the page default export so that `BriefActions` is used:

  Add to the imports at top:
  ```tsx
  import { BriefActions } from './BriefActions';
  ```

  Replace the `actions` prop inside `<Topbar ... actions={...}>` (currently three static buttons) with:
  ```tsx
  actions={<BriefActions id={brief.id as number} status={brief.status ?? 'suggested'} />}
  ```

- [ ] **Step 3: Verify build**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 4: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/briefs/[id]/BriefActions.tsx" \
          "apps/cms/src/app/(frontend)/dashboard/briefs/[id]/page.tsx"
  git commit -m "feat(briefs): wire approve/reject buttons with useTransition pending state"
  ```

---

## Phase 2 — Live Data

### Task 4: Command page — real activity feed + agents panel

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/command/page.tsx`

- [ ] **Step 1: Rewrite getCommandData to include live feed and agents**

  Replace the entire `apps/cms/src/app/(frontend)/dashboard/command/page.tsx` with:

  ```tsx
  import { getPayload } from 'payload';
  import config from '@payload-config';
  import { Topbar } from '../_components/Topbar';
  import { KpiCard } from '../_components/KpiCard';

  export const metadata = { title: 'Command · PRISM' };

  type AuditEvent = {
    id: number;
    action?: string;
    collection?: string;
    docTitle?: string;
    actorType?: string;
    timestamp?: string;
  };

  type AgentDoc = {
    id: number;
    name: string;
    type?: string;
    status?: string;
    lastRunAt?: string;
  };

  const TYPE_ICONS: Record<string, string> = {
    'brief-writer': '📝',
    research: '🔍',
    analytics: '📊',
    distribution: '📤',
  };

  async function getCommandData() {
    try {
      const payload = await getPayload({ config });
      const [briefs, posts, subscribers, activeAgents, recentEvents, allAgents] =
        await Promise.all([
          payload
            .find({
              collection: 'content-briefs',
              where: { status: { equals: 'suggested' } },
              limit: 0,
            })
            .catch(() => ({ totalDocs: 0 })),
          payload
            .find({ collection: 'posts', limit: 0 })
            .catch(() => ({ totalDocs: 0 })),
          payload
            .find({ collection: 'subscribers', limit: 0 })
            .catch(() => ({ totalDocs: 0 })),
          payload
            .find({
              collection: 'agents-config',
              where: { status: { equals: 'running' } },
              limit: 0,
            })
            .catch(() => ({ totalDocs: 0 })),
          payload
            .find({
              collection: 'audit-events',
              sort: '-timestamp',
              limit: 5,
              overrideAccess: true,
            })
            .catch(() => ({ docs: [] })),
          payload
            .find({ collection: 'agents-config', limit: 10 })
            .catch(() => ({ docs: [] })),
        ]);

      return {
        briefsPending: briefs.totalDocs ?? 0,
        postsPublished: posts.totalDocs ?? 0,
        subscribersTotal: subscribers.totalDocs ?? 0,
        agentsActive: activeAgents.totalDocs ?? 0,
        recentEvents: (recentEvents.docs ?? []) as AuditEvent[],
        agents: (allAgents.docs ?? []) as AgentDoc[],
      };
    } catch {
      return {
        briefsPending: 0,
        postsPublished: 0,
        subscribersTotal: 0,
        agentsActive: 0,
        recentEvents: [] as AuditEvent[],
        agents: [] as AgentDoc[],
      };
    }
  }

  function actorDot(actorType?: string): 'green' | 'amber' | 'indigo' {
    if (actorType === 'agent') return 'indigo';
    if (actorType === 'system') return 'amber';
    return 'green';
  }

  function relativeTime(ts?: string): string {
    if (!ts) return '—';
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  export default async function CommandPage() {
    const data = await getCommandData();
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const feedItems: Array<{ dot: 'green' | 'amber' | 'indigo'; text: string; time: string }> =
      data.recentEvents.length > 0
        ? data.recentEvents.map((e) => ({
            dot: actorDot(e.actorType),
            text: `${e.action ?? 'action'} · ${e.docTitle ?? e.collection ?? '—'}`,
            time: relativeTime(e.timestamp),
          }))
        : [
            { dot: 'indigo', text: 'Welcome to the operator shell', time: 'just now' },
            { dot: 'green', text: 'Pulse design system applied', time: 'today' },
            {
              dot: 'amber',
              text: 'Configure your first agent to start surfacing briefs',
              time: '—',
            },
          ];

    const agentRows =
      data.agents.length > 0
        ? data.agents.map((a) => ({
            icon: TYPE_ICONS[a.type ?? ''] ?? '🤖',
            name: a.name,
            status: (a.status ?? 'idle') as 'running' | 'idle',
          }))
        : [
            { icon: '📝', name: 'Brief writer', status: 'idle' as const },
            { icon: '🔍', name: 'Research', status: 'idle' as const },
            { icon: '📊', name: 'Analytics', status: 'idle' as const },
            { icon: '📤', name: 'Distribution', status: 'idle' as const },
          ];

    return (
      <>
        <Topbar
          title="Command"
          meta={today}
          actions={
            <>
              <a href="/dashboard/briefs" className="btn btn--ghost">
                View all briefs
              </a>
              <button type="button" className="btn btn--primary">
                + New brief
              </button>
            </>
          }
        />
        <div className="dash-content fade-in">
          <div className="dash-kpis">
            <KpiCard
              label="Briefs pending"
              value={data.briefsPending}
              accent
              delta={data.briefsPending > 0 ? 'needs review' : 'all caught up'}
            />
            <KpiCard
              label="Published (30d)"
              value={data.postsPublished}
              delta="content shipped"
            />
            <KpiCard
              label="Subscribers"
              value={data.subscribersTotal.toLocaleString()}
              delta="audience"
            />
            <KpiCard
              label="Agents active"
              value={data.agentsActive}
              accent
              delta={data.agentsActive > 0 ? 'running now' : 'all idle'}
              deltaNegative={data.agentsActive === 0}
            />
          </div>

          <div className="dash-lower">
            <div className="card">
              <div className="card-section-label">Activity feed</div>
              {feedItems.map((item, i) => (
                <ActivityItem key={i} dot={item.dot} text={item.text} time={item.time} />
              ))}
            </div>
            <div className="card">
              <div className="card-section-label">Agents</div>
              {agentRows.map((row, i) => (
                <AgentRow key={i} icon={row.icon} name={row.name} status={row.status} />
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  function ActivityItem({
    dot,
    text,
    time,
  }: {
    dot: 'green' | 'amber' | 'indigo';
    text: string;
    time: string;
  }) {
    const dotColor =
      dot === 'green'
        ? 'var(--success)'
        : dot === 'amber'
          ? 'var(--warning)'
          : 'var(--accent-glow)';
    return (
      <div className="dash-feed-item">
        <span className="dash-feed-item__dot" style={{ background: dotColor }} aria-hidden />
        <span className="dash-feed-item__text">{text}</span>
        <span className="dash-feed-item__time">{time}</span>
      </div>
    );
  }

  function AgentRow({
    icon,
    name,
    status,
  }: {
    icon: string;
    name: string;
    status: 'running' | 'idle';
  }) {
    return (
      <div className="dash-agent-row">
        <span className="dash-agent-row__icon" aria-hidden>
          {icon}
        </span>
        <span className="dash-agent-row__name">{name}</span>
        <span className={`pill pill--${status}`}>
          {status === 'running' ? '● Running' : '○ Idle'}
        </span>
      </div>
    );
  }
  ```

- [ ] **Step 2: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/command/page.tsx"
  git commit -m "feat(command): live activity feed from audit-events and real agent status"
  ```

---

### Task 5: Sidebar badge count

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/layout.tsx`
- Modify: `apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx`

- [ ] **Step 1: Update Sidebar to accept briefBadge prop**

  In `Sidebar.tsx`, change the `Sidebar` function signature and the nav sections to use the badge prop:

  Replace the entire file with:

  ```tsx
  'use client';

  import Link from 'next/link';
  import { usePathname } from 'next/navigation';
  import { useState, useEffect } from 'react';
  import { TenantSwitcher } from './TenantSwitcher';

  type NavItem = { href: string; icon: string; label: string; badge?: number };
  type NavSection = { title: string; items: NavItem[] };

  function buildSections(briefBadge: number): NavSection[] {
    return [
      {
        title: 'Operator',
        items: [
          { href: '/dashboard/command', icon: '⚡', label: 'Command' },
          { href: '/dashboard/strategy', icon: '💡', label: 'Strategy' },
          { href: '/dashboard/agents', icon: '🤖', label: 'Agents' },
        ],
      },
      {
        title: 'Content',
        items: [
          {
            href: '/dashboard/briefs',
            icon: '📝',
            label: 'Briefs',
            badge: briefBadge > 0 ? briefBadge : undefined,
          },
          { href: '/dashboard/distribution', icon: '📤', label: 'Distribution' },
        ],
      },
      {
        title: 'Insights',
        items: [{ href: '/dashboard/analytics', icon: '📈', label: 'Analytics' }],
      },
    ];
  }

  export function Sidebar({ briefBadge = 0 }: { briefBadge?: number }) {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
      const stored = localStorage.getItem('dash-sidebar-collapsed');
      if (stored === 'true') setCollapsed(true);
    }, []);

    const toggle = () => {
      setCollapsed((prev) => {
        const next = !prev;
        localStorage.setItem('dash-sidebar-collapsed', String(next));
        return next;
      });
    };

    const sections = buildSections(briefBadge);

    return (
      <aside className="dash-sidebar" data-collapsed={collapsed ? 'true' : undefined}>
        <div className="dash-sidebar__top">
          {!collapsed && <TenantSwitcher />}
          <button
            type="button"
            className="dash-sidebar__collapse-btn"
            onClick={toggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? '›' : '‹'}
          </button>
        </div>
        <nav className="dash-sidebar__nav">
          {sections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <div className="dash-sidebar__section-label">{section.title}</div>
              )}
              {section.items.map((item) => {
                const active = pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`dash-sidebar__item ${active ? 'is-active' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="dash-sidebar__icon" aria-hidden>
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <span className="dash-sidebar__label">{item.label}</span>
                    )}
                    {!collapsed && item.badge !== undefined && (
                      <span className="dash-sidebar__badge">{item.badge}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="dash-sidebar__bottom">
          <Link
            href="/dashboard/settings"
            className={`dash-sidebar__item ${pathname?.startsWith('/dashboard/settings') ? 'is-active' : ''}`}
            title={collapsed ? 'Settings' : undefined}
          >
            <span className="dash-sidebar__icon" aria-hidden>⚙️</span>
            {!collapsed && <span className="dash-sidebar__label">Settings</span>}
          </Link>
          <Link
            href="/admin"
            className="dash-sidebar__item"
            target="_blank"
            rel="noopener"
            title={collapsed ? 'Admin (editors)' : undefined}
          >
            <span className="dash-sidebar__icon" aria-hidden>📚</span>
            {!collapsed && <span className="dash-sidebar__label">Admin (editors)</span>}
          </Link>
        </div>
      </aside>
    );
  }
  ```

- [ ] **Step 2: Make layout.tsx async and pass briefBadge**

  Replace `apps/cms/src/app/(frontend)/dashboard/layout.tsx` with:

  ```tsx
  import type { ReactNode } from 'react';
  import { getPayload } from 'payload';
  import config from '@payload-config';
  import { Sidebar } from './_components/Sidebar';
  import './dashboard.css';

  export default async function DashboardLayout({ children }: { children: ReactNode }) {
    let briefBadge = 0;
    try {
      const payload = await getPayload({ config });
      const result = await payload.find({
        collection: 'content-briefs',
        where: { status: { equals: 'suggested' } },
        limit: 0,
      });
      briefBadge = result.totalDocs ?? 0;
    } catch {
      // non-fatal — badge shows 0
    }

    return (
      <div className="dash-shell">
        <Sidebar briefBadge={briefBadge} />
        <main className="dash-main">{children}</main>
      </div>
    );
  }
  ```

- [ ] **Step 3: Add sidebar collapse CSS**

  Append to `apps/cms/src/app/(frontend)/dashboard/dashboard.css`:

  ```css
  /* Sidebar collapse --------------------------------------------- */
  .dash-sidebar[data-collapsed] {
    width: 56px;
  }

  .dash-sidebar[data-collapsed] .dash-sidebar__top {
    justify-content: center;
    padding: 12px 8px;
  }

  .dash-sidebar[data-collapsed] .dash-sidebar__item {
    justify-content: center;
    padding: 0;
    width: 40px;
    height: 40px;
    margin: 0 auto;
  }

  .dash-sidebar__collapse-btn {
    background: none;
    border: none;
    color: var(--text-4);
    cursor: pointer;
    font-size: 14px;
    padding: 4px 8px;
    border-radius: var(--radius-md);
    transition: color 100ms ease, background 100ms ease;
    margin-left: auto;
    display: flex;
    align-items: center;
  }

  .dash-sidebar__collapse-btn:hover {
    background: var(--surface-3);
    color: var(--text-2);
  }
  ```

- [ ] **Step 4: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 5: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/layout.tsx" \
          "apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx" \
          "apps/cms/src/app/(frontend)/dashboard/dashboard.css"
  git commit -m "feat(sidebar): badge count from live briefs + collapse toggle with localStorage"
  ```

---

### Task 6: Strategy — brand statement

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/strategy/page.tsx`

- [ ] **Step 1: Add lexicalToText helper and brandStatement field**

  Replace `apps/cms/src/app/(frontend)/dashboard/strategy/page.tsx` with:

  ```tsx
  import { getPayload } from 'payload';
  import config from '@payload-config';
  import { Topbar } from '../_components/Topbar';

  export const metadata = { title: 'Strategy · PRISM' };

  type LexicalNode = {
    type?: string;
    text?: string;
    children?: LexicalNode[];
  };

  function lexicalToText(node: LexicalNode | unknown): string {
    if (!node || typeof node !== 'object') return '';
    const n = node as LexicalNode;
    if (n.type === 'text' && n.text) return n.text;
    if (!Array.isArray(n.children)) return '';
    return n.children.map(lexicalToText).join(' ');
  }

  type StrategyDoc = {
    brandStatement?: { root?: LexicalNode };
    pillars?: { name: string; weight: number; description?: string }[];
    voiceTraits?: { trait: string }[];
  };

  async function getStrategy(): Promise<StrategyDoc | null> {
    try {
      const payload = await getPayload({ config });
      const result = await payload.find({ collection: 'strategy', limit: 1 });
      return (result.docs[0] as StrategyDoc) ?? null;
    } catch {
      return null;
    }
  }

  export default async function StrategyPage() {
    const strategy = await getStrategy();
    const pillars = strategy?.pillars ?? [];
    const traits = strategy?.voiceTraits ?? [];
    const brandText = strategy?.brandStatement?.root
      ? lexicalToText(strategy.brandStatement.root).trim()
      : '';

    return (
      <>
        <Topbar
          crumbs={[{ label: 'Operator' }, { label: 'Strategy' }]}
          title="Strategy"
          actions={
            <>
              <button type="button" className="btn btn--ghost">Edit voice</button>
              <button type="button" className="btn btn--primary">+ Pillar</button>
            </>
          }
        />
        <div className="dash-content fade-in">
          <div className="dash-strategy">
            {/* Brand statement */}
            {brandText && (
              <div className="card" style={{ gridColumn: '1 / -1' }}>
                <div className="card-section-label">Brand statement</div>
                <p
                  className="dash-editor__text"
                  style={{ fontStyle: 'italic', lineHeight: 1.65 }}
                >
                  &ldquo;{brandText}&rdquo;
                </p>
              </div>
            )}

            {/* Pillars */}
            <div className="card">
              <div className="card-section-label">Content pillars</div>
              {pillars.length === 0 ? (
                <p className="dash-editor__text dash-editor__text--muted">
                  No pillars set yet. Add one to start guiding your content mix.
                </p>
              ) : (
                pillars.map((p, i) => (
                  <div key={i} className="dash-pillar">
                    <div className="dash-pillar__bar" />
                    <div className="dash-pillar__name">{p.name}</div>
                    <div className="dash-pillar__pct">{p.weight}%</div>
                  </div>
                ))
              )}
            </div>

            {/* Voice & tone */}
            <div className="card">
              <div className="card-section-label">Voice &amp; tone</div>
              {traits.length === 0 ? (
                <p className="dash-editor__text dash-editor__text--muted">
                  No voice traits set yet. Define a few words that shape every brief.
                </p>
              ) : (
                <div>
                  {traits.map((t, i) => (
                    <span key={i} className="dash-trait">
                      {t.trait}
                    </span>
                  ))}
                </div>
              )}
              <p
                style={{
                  fontSize: 11,
                  color: 'var(--text-4)',
                  marginTop: 14,
                  lineHeight: 1.5,
                }}
              >
                Agents reference this when generating briefs. Edit to retune the whole pipeline.
              </p>
            </div>

            {/* Calendar */}
            <div className="card">
              <div className="card-section-label">This month</div>
              <p className="dash-editor__text dash-editor__text--muted">
                Calendar view coming soon. Until then, the briefs queue is your map.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }
  ```

- [ ] **Step 2: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/strategy/page.tsx"
  git commit -m "feat(strategy): render brand statement from Lexical richText JSON"
  ```

---

## Phase 3 — Analytics Charts

### Task 7: Install recharts

- [ ] **Step 1: Install recharts in the CMS app**

  Run: `cd /Users/abhishek/prism && pnpm add recharts@^2.12.7 --filter @prism/cms`
  Expected: Package added, lockfile updated.

- [ ] **Step 2: Commit lockfile and package.json**

  ```bash
  cd /Users/abhishek/prism
  git add apps/cms/package.json pnpm-lock.yaml
  git commit -m "chore(deps): add recharts@^2.12.7 for analytics charts"
  ```

---

### Task 8: ViewsChart client component

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/analytics/ViewsChart.tsx`

- [ ] **Step 1: Create the ViewsChart client component**

  ```tsx
  // apps/cms/src/app/(frontend)/dashboard/analytics/ViewsChart.tsx
  'use client';

  import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Legend,
  } from 'recharts';

  export type ChartDatum = { date: string; views: number; visitors: number };

  export function ViewsChart({ data }: { data: ChartDatum[] }) {
    if (data.length === 0) return null;

    return (
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: 'var(--text-4)' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'var(--text-4)' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--surface-3)',
              border: 'none',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--text-1)',
            }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, color: 'var(--text-3)' }}
          />
          <Line
            type="monotone"
            dataKey="views"
            stroke="var(--accent-glow)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          <Line
            type="monotone"
            dataKey="visitors"
            stroke="var(--success)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  ```

- [ ] **Step 2: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/analytics/ViewsChart.tsx"
  git commit -m "feat(analytics): ViewsChart recharts line chart client component"
  ```

---

### Task 9: Analytics — time-range filter + chart integration

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/analytics/page.tsx`

- [ ] **Step 1: Rewrite analytics/page.tsx with time-range filter and chart**

  Replace the entire file with:

  ```tsx
  import { getPayload } from 'payload';
  import config from '@payload-config';
  import { Topbar } from '../_components/Topbar';
  import { KpiCard } from '../_components/KpiCard';
  import { ViewsChart, type ChartDatum } from './ViewsChart';

  export const metadata = { title: 'Analytics · PRISM' };

  const RANGE_OPTIONS = [
    { label: '7d', value: '7' },
    { label: '30d', value: '30' },
    { label: '90d', value: '90' },
  ];

  type PerfDoc = {
    id: string | number;
    post?: { id?: string | number; title?: string } | string | number;
    pageViews?: number;
    uniqueVisitors?: number;
    avgTimeOnPage?: number;
    bounceRate?: number;
    conversions?: number;
    measuredAt?: string;
  };

  async function getAnalyticsData(days: number) {
    try {
      const payload = await getPayload({ config });
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

      const [perf, subscribers, posts] = await Promise.all([
        payload
          .find({
            collection: 'content-performance',
            limit: 100,
            sort: '-measuredAt',
            where: { measuredAt: { greater_than: since } },
          })
          .catch(() => ({ docs: [], totalDocs: 0 })),
        payload
          .find({ collection: 'subscribers', limit: 0 })
          .catch(() => ({ totalDocs: 0 })),
        payload
          .find({ collection: 'posts', limit: 0 })
          .catch(() => ({ totalDocs: 0 })),
      ]);

      const rows = perf.docs as PerfDoc[];

      const totalViews = rows.reduce((sum, r) => sum + (r.pageViews ?? 0), 0);
      const totalVisitors = rows.reduce((sum, r) => sum + (r.uniqueVisitors ?? 0), 0);
      const avgBounce =
        rows.length > 0
          ? Math.round(rows.reduce((sum, r) => sum + (r.bounceRate ?? 0), 0) / rows.length)
          : null;
      const totalConversions = rows.reduce((sum, r) => sum + (r.conversions ?? 0), 0);

      // Build chart data: group rows by date, sum views+visitors per day
      const dayMap = new Map<string, { views: number; visitors: number }>();
      for (const r of rows) {
        if (!r.measuredAt) continue;
        const date = new Date(r.measuredAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        const prev = dayMap.get(date) ?? { views: 0, visitors: 0 };
        dayMap.set(date, {
          views: prev.views + (r.pageViews ?? 0),
          visitors: prev.visitors + (r.uniqueVisitors ?? 0),
        });
      }
      const chartData: ChartDatum[] = Array.from(dayMap.entries())
        .map(([date, vals]) => ({ date, ...vals }))
        .reverse();

      return {
        subscribersTotal: subscribers.totalDocs ?? 0,
        postsTotal: posts.totalDocs ?? 0,
        totalViews,
        totalVisitors,
        avgBounce,
        totalConversions,
        recentRows: rows.slice(0, 20),
        chartData,
        hasData: rows.length > 0,
      };
    } catch {
      return {
        subscribersTotal: 0,
        postsTotal: 0,
        totalViews: 0,
        totalVisitors: 0,
        avgBounce: null,
        totalConversions: 0,
        recentRows: [] as PerfDoc[],
        chartData: [] as ChartDatum[],
        hasData: false,
      };
    }
  }

  function fmtNum(n: number) {
    return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
  }

  export default async function AnalyticsPage({
    searchParams,
  }: {
    searchParams?: { days?: string };
  }) {
    const daysParam = searchParams?.days ?? '30';
    const days = [7, 30, 90].includes(Number(daysParam)) ? Number(daysParam) : 30;
    const d = await getAnalyticsData(days);

    return (
      <>
        <Topbar
          crumbs={[{ label: 'Insights' }, { label: 'Analytics' }]}
          title="Analytics"
          actions={
            <div className="dash-filter-bar" style={{ margin: 0 }}>
              {RANGE_OPTIONS.map((opt) => (
                <a
                  key={opt.value}
                  href={`/dashboard/analytics?days=${opt.value}`}
                  className={`dash-chip ${days === Number(opt.value) ? 'is-active' : ''}`}
                >
                  {opt.label}
                </a>
              ))}
            </div>
          }
        />
        <div className="dash-content fade-in">
          <div className="dash-kpis">
            <KpiCard
              label="Subscribers"
              value={d.subscribersTotal.toLocaleString()}
              delta="total audience"
            />
            <KpiCard
              label="Page views"
              value={d.hasData ? fmtNum(d.totalViews) : '—'}
              delta={d.hasData ? `last ${days}d` : 'no data yet'}
              deltaNegative={!d.hasData}
            />
            <KpiCard
              label="Unique visitors"
              value={d.hasData ? fmtNum(d.totalVisitors) : '—'}
              delta={d.hasData ? 'unique sessions' : 'no data yet'}
              deltaNegative={!d.hasData}
            />
            <KpiCard label="Posts published" value={d.postsTotal} delta="content catalogue" />
          </div>

          {d.hasData ? (
            <>
              <div className="card" style={{ marginTop: 16, marginBottom: 16, padding: '18px 18px 10px' }}>
                <div className="card-section-label" style={{ marginBottom: 12 }}>
                  Views &amp; visitors — last {days}d
                </div>
                <ViewsChart data={d.chartData} />
              </div>

              <div className="dash-table">
                <div
                  className="dash-table__head"
                  style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>Post</div>
                  <div>Views</div>
                  <div>Visitors</div>
                  <div>Bounce %</div>
                  <div>Measured</div>
                </div>
                {d.recentRows.map((row) => {
                  const postTitle =
                    typeof row.post === 'object' && row.post !== null
                      ? ((row.post as { title?: string }).title ??
                        String((row.post as { id?: string | number }).id ?? '—'))
                      : String(row.post ?? '—');
                  return (
                    <div
                      key={row.id}
                      className="dash-table__row"
                      style={{ gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr' }}
                    >
                      <div>
                        <div className="dash-table__title">{postTitle}</div>
                      </div>
                      <div className="dash-table__cell">{row.pageViews ?? '—'}</div>
                      <div className="dash-table__cell">{row.uniqueVisitors ?? '—'}</div>
                      <div className="dash-table__cell">
                        {row.bounceRate != null ? `${row.bounceRate}%` : '—'}
                      </div>
                      <div className="dash-table__cell">
                        {row.measuredAt
                          ? new Date(row.measuredAt).toLocaleDateString()
                          : '—'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {d.avgBounce !== null && (
                <div className="ai-banner" style={{ marginTop: 14 }}>
                  <span className="ai-banner__dot" aria-hidden />
                  <span className="ai-banner__text">
                    Average bounce rate over the last {days}d:{' '}
                    <strong>{d.avgBounce}%</strong>.{' '}
                    {d.avgBounce > 70
                      ? 'Higher than ideal — consider improving content hooks.'
                      : 'Healthy engagement signal.'}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div
              className="card"
              style={{
                marginTop: 16,
                minHeight: 240,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 10,
                textAlign: 'center',
              }}
            >
              <div className="card-section-label">No performance data yet</div>
              <p style={{ color: 'var(--text-3)', fontSize: 13, maxWidth: 360 }}>
                Connect an analytics source (Plausible, GA4) and push events to the{' '}
                <code>content-performance</code> collection via the API to start seeing insights
                here.
              </p>
              <a
                href="/admin/collections/content-performance"
                className="btn btn--ghost"
                style={{ marginTop: 4 }}
              >
                View collection →
              </a>
            </div>
          )}
        </div>
      </>
    );
  }
  ```

- [ ] **Step 2: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/analytics/page.tsx"
  git commit -m "feat(analytics): time-range filter chips + ViewsChart integration"
  ```

---

## Phase 4 — Agent Modal & Metrics

### Task 10: Agent configure server action

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/agents/actions.ts`

- [ ] **Step 1: Create agents server actions file**

  ```typescript
  // apps/cms/src/app/(frontend)/dashboard/agents/actions.ts
  'use server';

  import { getPayload } from 'payload';
  import config from '@payload-config';
  import { revalidatePath } from 'next/cache';

  export type AgentSaveData = {
    name: string;
    description?: string;
    prompt?: string;
    model?: string;
    trigger?: string;
    cronSchedule?: string;
  };

  export async function saveAgentAction(
    id: number | undefined,
    data: AgentSaveData,
  ): Promise<void> {
    const payload = await getPayload({ config });

    if (id !== undefined) {
      await payload.update({
        collection: 'agents-config',
        id,
        data,
        overrideAccess: true,
      });
    } else {
      await payload.create({
        collection: 'agents-config',
        data: {
          ...data,
          type: 'brief-writer',
          status: 'idle',
        },
        overrideAccess: true,
      });
    }

    revalidatePath('/dashboard/agents');
    revalidatePath('/dashboard/command');
  }
  ```

- [ ] **Step 2: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/agents/actions.ts"
  git commit -m "feat(agents): saveAgentAction server action (create + update)"
  ```

---

### Task 11: Agent configure modal

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/agents/AgentConfigModal.tsx`

- [ ] **Step 1: Create the modal component**

  ```tsx
  // apps/cms/src/app/(frontend)/dashboard/agents/AgentConfigModal.tsx
  'use client';

  import { useRef, useEffect, useTransition } from 'react';
  import { saveAgentAction, type AgentSaveData } from './actions';

  type AgentDoc = {
    id: number;
    name: string;
    type?: string;
    status?: string;
    description?: string;
    prompt?: string;
    model?: string;
    trigger?: string;
    cronSchedule?: string;
  };

  export function AgentConfigModal({
    agent,
    onClose,
  }: {
    agent: Partial<AgentDoc> & { id?: number };
    onClose: () => void;
  }) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
      dialogRef.current?.showModal();
    }, []);

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const data: AgentSaveData = {
        name: fd.get('name') as string,
        description: (fd.get('description') as string) || undefined,
        prompt: (fd.get('prompt') as string) || undefined,
        model: (fd.get('model') as string) || 'claude-sonnet',
        trigger: (fd.get('trigger') as string) || 'manual',
        cronSchedule: (fd.get('cronSchedule') as string) || undefined,
      };
      startTransition(async () => {
        await saveAgentAction(agent.id, data);
        onClose();
      });
    }

    return (
      <dialog ref={dialogRef} className="dash-modal" onClose={onClose}>
        <div className="dash-modal__header">
          <span className="card-section-label" style={{ margin: 0 }}>
            {agent.id ? 'Configure agent' : 'New agent'}
          </span>
          <button
            type="button"
            className="dash-modal__close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="dash-modal__body">
          <label className="dash-modal__label">
            Name
            <input
              name="name"
              required
              defaultValue={agent.name ?? ''}
              className="dash-modal__input"
              placeholder="Brief writer"
            />
          </label>

          <label className="dash-modal__label">
            Description
            <input
              name="description"
              defaultValue={agent.description ?? ''}
              className="dash-modal__input"
              placeholder="What this agent does…"
            />
          </label>

          <label className="dash-modal__label">
            System prompt
            <textarea
              name="prompt"
              defaultValue={agent.prompt ?? ''}
              className="dash-modal__textarea"
              rows={5}
              placeholder="You are a content strategist…"
            />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label className="dash-modal__label">
              Model
              <select name="model" defaultValue={agent.model ?? 'claude-sonnet'} className="dash-modal__select">
                <option value="claude-sonnet">Claude Sonnet</option>
                <option value="claude-opus">Claude Opus</option>
                <option value="claude-haiku">Claude Haiku</option>
              </select>
            </label>

            <label className="dash-modal__label">
              Trigger
              <select name="trigger" defaultValue={agent.trigger ?? 'manual'} className="dash-modal__select">
                <option value="manual">Manual</option>
                <option value="cron">Cron</option>
                <option value="event">Event</option>
              </select>
            </label>
          </div>

          <label className="dash-modal__label">
            Cron schedule
            <input
              name="cronSchedule"
              defaultValue={agent.cronSchedule ?? ''}
              className="dash-modal__input"
              placeholder="0 8 * * 1  (e.g. every Monday 8 AM)"
            />
          </label>

          <div className="dash-modal__footer">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={isPending}>
              {isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </dialog>
    );
  }
  ```

- [ ] **Step 2: Add modal CSS to dashboard.css**

  Append these styles to `apps/cms/src/app/(frontend)/dashboard/dashboard.css`:

  ```css
  /* ─── Dialog modal ───────────────────────────────────────────────────────── */
  .dash-modal {
    background: var(--surface-2);
    border: 1px solid var(--surface-3);
    border-radius: var(--radius-2xl);
    padding: 0;
    width: min(520px, 95vw);
    color: var(--text-1);
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4);
  }

  .dash-modal::backdrop {
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(4px);
  }

  .dash-modal__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px;
    border-bottom: 1px solid var(--surface-3);
  }

  .dash-modal__close {
    background: none;
    border: none;
    color: var(--text-4);
    cursor: pointer;
    font-size: 14px;
    padding: 4px 8px;
    border-radius: var(--radius-md);
    transition: color 100ms ease, background 100ms ease;
  }
  .dash-modal__close:hover { background: var(--surface-3); color: var(--text-1); }

  .dash-modal__body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .dash-modal__label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-3);
    font-family: var(--font-display, sans-serif);
  }

  .dash-modal__input,
  .dash-modal__select,
  .dash-modal__textarea {
    background: var(--surface-1);
    border: 1px solid var(--surface-3);
    border-radius: var(--radius-md);
    padding: 8px 10px;
    font-size: 13px;
    color: var(--text-1);
    font-family: var(--font-body, sans-serif);
    width: 100%;
    transition: border-color 100ms ease;
    box-sizing: border-box;
  }

  .dash-modal__input:focus,
  .dash-modal__select:focus,
  .dash-modal__textarea:focus {
    outline: none;
    border-color: var(--accent);
  }

  .dash-modal__textarea {
    resize: vertical;
    line-height: 1.5;
  }

  .dash-modal__footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 8px;
    margin-top: 4px;
    border-top: 1px solid var(--surface-3);
  }
  ```

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/agents/AgentConfigModal.tsx" \
          "apps/cms/src/app/(frontend)/dashboard/dashboard.css"
  git commit -m "feat(agents): AgentConfigModal with HTML5 dialog + form CSS"
  ```

---

### Task 12: Agents page — client grid with modal + metrics

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/agents/AgentsPageClient.tsx`
- Modify: `apps/cms/src/app/(frontend)/dashboard/agents/page.tsx`

- [ ] **Step 1: Create AgentsPageClient**

  ```tsx
  // apps/cms/src/app/(frontend)/dashboard/agents/AgentsPageClient.tsx
  'use client';

  import { useState } from 'react';
  import { AgentConfigModal } from './AgentConfigModal';

  type AgentDoc = {
    id: number;
    name: string;
    type?: string;
    status?: string;
    description?: string;
    prompt?: string;
    model?: string;
    trigger?: string;
    cronSchedule?: string;
    lastRunAt?: string;
    metrics?: Record<string, unknown> | null;
  };

  type TemplateAgent = {
    type: string;
    name: string;
    description: string;
  };

  const TYPE_ICONS: Record<string, string> = {
    'brief-writer': '📝',
    research: '🔍',
    analytics: '📊',
    distribution: '📤',
  };

  const TYPE_LABELS: Record<string, string> = {
    'brief-writer': 'Brief writer',
    research: 'Research',
    analytics: 'Analytics',
    distribution: 'Distribution',
  };

  function MetricsRow({ label, value }: { label: string; value: unknown }) {
    if (value === null || value === undefined) return null;
    return (
      <div className="dash-side-row" style={{ padding: '4px 0' }}>
        <span className="dash-side-row__k" style={{ textTransform: 'capitalize' }}>
          {label.replace(/([A-Z])/g, ' $1').trim()}
        </span>
        <span className="dash-side-row__v">{String(value)}</span>
      </div>
    );
  }

  export function AgentsPageClient({
    configured,
    showTemplates,
    TEMPLATE_AGENTS,
  }: {
    configured: AgentDoc[];
    showTemplates: boolean;
    TEMPLATE_AGENTS: TemplateAgent[];
  }) {
    const [modalAgent, setModalAgent] = useState<
      (Partial<AgentDoc> & { id?: number }) | null
    >(null);

    const items = showTemplates ? TEMPLATE_AGENTS : configured;

    return (
      <>
        {showTemplates && (
          <div className="ai-banner" style={{ marginBottom: 18 }}>
            <span className="ai-banner__dot pulse-dot" aria-hidden />
            <span className="ai-banner__text">
              <strong>No agents configured yet.</strong> Below are the four built-in templates.
              Click any to set it up.
            </span>
          </div>
        )}

        <div className="dash-agents-grid">
          {items.map((agent, i) => {
            const doc = agent as AgentDoc;
            const tmpl = agent as TemplateAgent;
            const type = doc.type ?? tmpl.type;
            const status = showTemplates ? 'idle' : (doc.status ?? 'idle');
            const metrics = doc.metrics as Record<string, unknown> | null | undefined;

            return (
              <div key={doc.id ?? `template-${i}`} className="card">
                <div className="dash-agent-card__head">
                  <div className="dash-agent-card__icon" aria-hidden>
                    {TYPE_ICONS[type ?? ''] ?? '🤖'}
                  </div>
                  <div className="dash-agent-card__info">
                    <h3>{doc.name ?? TYPE_LABELS[type ?? ''] ?? 'Agent'}</h3>
                    <p>{doc.description ?? tmpl.description ?? 'No description.'}</p>
                  </div>
                  <span
                    className={`pill pill--${status === 'running' ? 'running' : 'idle'}`}
                  >
                    {status === 'running' ? '● Running' : '○ Idle'}
                  </span>
                </div>

                {!showTemplates && metrics && Object.keys(metrics).length > 0 && (
                  <div
                    style={{
                      background: 'var(--surface-1)',
                      borderRadius: 'var(--radius-md)',
                      padding: '8px 12px',
                      marginBottom: 12,
                    }}
                  >
                    {Object.entries(metrics).map(([k, v]) => (
                      <MetricsRow key={k} label={k} value={v} />
                    ))}
                  </div>
                )}

                {!showTemplates && doc.lastRunAt && (
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-4)',
                      fontFamily: 'var(--font-mono)',
                      marginBottom: 10,
                    }}
                  >
                    Last run: {new Date(doc.lastRunAt).toLocaleString()}
                  </div>
                )}

                <div className="dash-agent-card__foot">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() =>
                      setModalAgent(
                        showTemplates
                          ? { type: tmpl.type, name: tmpl.name, description: tmpl.description }
                          : doc,
                      )
                    }
                  >
                    {showTemplates ? 'Set up' : 'Configure'}
                  </button>
                  {!showTemplates && (
                    <button type="button" className="btn btn--ghost">
                      Run now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {modalAgent && (
          <AgentConfigModal agent={modalAgent} onClose={() => setModalAgent(null)} />
        )}
      </>
    );
  }
  ```

- [ ] **Step 2: Update agents/page.tsx to delegate to AgentsPageClient**

  Replace the entire `agents/page.tsx` with:

  ```tsx
  import { getPayload } from 'payload';
  import config from '@payload-config';
  import { Topbar } from '../_components/Topbar';
  import { AgentsPageClient } from './AgentsPageClient';

  export const metadata = { title: 'Agents · PRISM' };

  type AgentDoc = {
    id: number;
    name: string;
    type?: string;
    status?: string;
    description?: string;
    prompt?: string;
    model?: string;
    trigger?: string;
    cronSchedule?: string;
    lastRunAt?: string;
    metrics?: Record<string, unknown> | null;
  };

  const TEMPLATE_AGENTS = [
    {
      type: 'brief-writer',
      name: 'Brief writer',
      description: 'Generates content briefs from strategy pillars and recent activity.',
    },
    {
      type: 'research',
      name: 'Research agent',
      description: 'Pulls relevant references and sources for upcoming briefs.',
    },
    {
      type: 'analytics',
      name: 'Analytics agent',
      description: 'Surfaces patterns and anomalies in published content performance.',
    },
    {
      type: 'distribution',
      name: 'Distribution agent',
      description: 'Schedules and ships approved content across configured channels.',
    },
  ];

  async function getAgents(): Promise<AgentDoc[]> {
    try {
      const payload = await getPayload({ config });
      const result = await payload.find({ collection: 'agents-config', limit: 50 });
      return result.docs as AgentDoc[];
    } catch {
      return [];
    }
  }

  export default async function AgentsPage() {
    const configured = await getAgents();
    const showTemplates = configured.length === 0;

    return (
      <>
        <Topbar
          crumbs={[{ label: 'Operator' }, { label: 'Agents' }]}
          title="Agents"
          actions={
            <button type="button" className="btn btn--primary">
              + New agent
            </button>
          }
        />
        <div className="dash-content fade-in">
          <AgentsPageClient
            configured={configured}
            showTemplates={showTemplates}
            TEMPLATE_AGENTS={TEMPLATE_AGENTS}
          />
        </div>
      </>
    );
  }
  ```

- [ ] **Step 3: Verify TypeScript**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1 | head -20`
  Expected: No new errors.

- [ ] **Step 4: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/agents/AgentsPageClient.tsx" \
          "apps/cms/src/app/(frontend)/dashboard/agents/page.tsx"
  git commit -m "feat(agents): configure modal integration + metrics display + template set-up flow"
  ```

---

## Phase 5 — Polish

### Task 13: Button size variants + pill CSS completions

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/dashboard.css`

- [ ] **Step 1: Append button sizes and missing pill variants**

  Append to the end of `apps/cms/src/app/(frontend)/dashboard/dashboard.css`:

  ```css
  /* ─── Button size variants ───────────────────────────────────────────────── */
  .btn--sm {
    padding: 4px 10px;
    font-size: 11px;
  }

  .btn--lg {
    padding: 10px 20px;
    font-size: 14px;
  }

  /* ─── Extra status pills ─────────────────────────────────────────────────── */
  .pill--dismissed {
    background: var(--surface-3);
    color: var(--text-3);
  }

  .pill--completed {
    background: var(--success-soft);
    color: var(--success);
  }

  .pill--in_progress {
    background: var(--warning-soft);
    color: var(--warning);
  }

  .pill--failed {
    background: rgba(255, 60, 60, 0.12);
    color: #ff5555;
  }
  ```

- [ ] **Step 2: Verify CSS is valid (no errors during build)**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms build 2>&1 | tail -10`
  Expected: Build succeeds (or pre-existing errors only).

- [ ] **Step 3: Commit**

  ```bash
  cd /Users/abhishek/prism
  git add "apps/cms/src/app/(frontend)/dashboard/dashboard.css"
  git commit -m "feat(css): btn--sm/lg size variants + dismissed/completed/failed pill colours"
  ```

---

### Task 14: Full build + typecheck verification

- [ ] **Step 1: Run full TypeScript check**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/cms exec tsc --noEmit 2>&1`
  Expected: Clean or same pre-existing errors as baseline.

- [ ] **Step 2: Run tests**

  Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test 2>&1 | tail -10`
  Expected: All tests pass.

- [ ] **Step 3: Confirm all routes resolve**

  Check that these pages export default functions (grep):
  ```bash
  grep -l "export default" \
    "apps/cms/src/app/(frontend)/dashboard/briefs/page.tsx" \
    "apps/cms/src/app/(frontend)/dashboard/briefs/[id]/page.tsx" \
    "apps/cms/src/app/(frontend)/dashboard/command/page.tsx" \
    "apps/cms/src/app/(frontend)/dashboard/strategy/page.tsx" \
    "apps/cms/src/app/(frontend)/dashboard/analytics/page.tsx" \
    "apps/cms/src/app/(frontend)/dashboard/agents/page.tsx"
  ```
  Expected: All 6 files listed.

- [ ] **Step 4: Final commit**

  ```bash
  cd /Users/abhishek/prism
  git commit --allow-empty -m "chore: dashboard-completion plan fully implemented — all 14 tasks done"
  ```

---

## Quick-reference: What each task delivers

| Task | Deliverable |
|---|---|
| 1 | Brief filter chips become `<a>` links; query filters by `?status=` |
| 2 | `approveBriefAction`, `rejectBriefAction`, `saveBriefAction` server actions |
| 3 | `BriefActions` client component with `useTransition` pending state |
| 4 | Command page reads live audit-events feed + real agents-config status |
| 5 | Layout async → `briefBadge` count passed to Sidebar; badge shown on Briefs nav item |
| 6 | Sidebar collapse toggle with localStorage persistence |
| 7 | Strategy `brandStatement` rendered via `lexicalToText` |
| 8 | `recharts@^2.12.7` installed |
| 9 | `ViewsChart` recharts `LineChart` client component |
| 10 | Analytics `?days=` time-range filter + chart powered by ViewsChart |
| 11 | `saveAgentAction` server action (create + update) |
| 12 | `AgentConfigModal` HTML5 `<dialog>` with full form |
| 13 | `AgentsPageClient` manages modal state + metrics display |
| 14 | `btn--sm/lg` + missing `pill--*` CSS variants |
