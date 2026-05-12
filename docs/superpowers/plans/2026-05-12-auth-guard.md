# Auth Guard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gate every `/dashboard/*` route behind a logged-in Payload author with role `admin` or `editor`; unauthenticated users redirect to `/admin/login`.

**Architecture:** Layout-based RSC check (not Edge middleware) using Payload's `auth({ headers })` against the existing `prism-token` cookie. Single helper `requireOperator()` runs at the top of the dashboard layout and either returns the operator context or redirects.

**Tech Stack:** Next.js 15 App Router, Payload CMS v3, TypeScript.

**Spec:** `docs/superpowers/specs/2026-05-12-auth-guard-design.md`

---

## File Structure

| Path | Responsibility |
|---|---|
| `apps/cms/src/app/(frontend)/dashboard/_lib/permissions.ts` (new) | `OPERATOR_ROLES` constant + `isOperator()` type guard |
| `apps/cms/src/app/(frontend)/dashboard/_lib/requireOperator.ts` (new) | Reads cookie, calls `payload.auth()`, validates role, returns `OperatorContext` or redirects |
| `apps/cms/src/app/(frontend)/dashboard/layout.tsx` (modify) | Call `requireOperator()` at the top; pass `user` to Sidebar |
| `apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx` (modify) | Accept `user` prop; render footer block with avatar + name + role + sign-out link |

---

### Task 1: Permissions helper

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/_lib/permissions.ts`

- [ ] **Step 1: Write the file**

```ts
export const OPERATOR_ROLES = ['admin', 'editor'] as const;
export type OperatorRole = (typeof OPERATOR_ROLES)[number];

export function isOperator(role: string | undefined | null): role is OperatorRole {
  return typeof role === 'string' && (OPERATOR_ROLES as readonly string[]).includes(role);
}
```

- [ ] **Step 2: Sanity-check TypeScript**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/_lib/permissions.ts
git commit -m "feat(dashboard): operator role constants + isOperator type guard"
```

---

### Task 2: `requireOperator()` helper

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/_lib/requireOperator.ts`

- [ ] **Step 1: Write the helper**

```ts
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import { isOperator } from './permissions';

export type OperatorContext = {
  user: { id: number; email: string; name?: string; role: string };
  tenant: { id: number; name?: string };
};

export async function requireOperator(opts?: { next?: string }): Promise<OperatorContext> {
  const hdrs = await headers();
  const payload = await getPayload({ config });

  const { user } = await payload.auth({ headers: hdrs });

  if (!user) {
    const next = opts?.next ?? '/dashboard';
    redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  }

  if (!isOperator(user.role)) {
    redirect('/admin?error=insufficient-role');
  }

  const tenantResult = await payload.find({ collection: 'tenants', limit: 1 });
  const tenant = tenantResult.docs[0];
  if (!tenant) {
    throw new Error('No tenant configured. Create one in /admin/collections/tenants.');
  }

  return {
    user: {
      id: user.id as number,
      email: user.email as string,
      name: (user as { name?: string }).name,
      role: user.role as string,
    },
    tenant: {
      id: tenant.id as number,
      name: (tenant as { name?: string }).name,
    },
  };
}
```

- [ ] **Step 2: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/_lib/requireOperator.ts
git commit -m "feat(dashboard): requireOperator helper — cookie auth + role gate"
```

---

### Task 3: Wire layout to `requireOperator()`

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/layout.tsx`

- [ ] **Step 1: Read current file**

Confirm the current layout fetches `briefBadge` and `tenant` inline.

- [ ] **Step 2: Replace with requireOperator call**

```tsx
import type { ReactNode } from 'react';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Sidebar } from './_components/Sidebar';
import { requireOperator } from './_lib/requireOperator';
import './dashboard.css';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, tenant } = await requireOperator();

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
    // non-fatal
  }

  const tenantInitial = (tenant.name ?? 'M').charAt(0).toUpperCase();

  return (
    <div className="dash-shell">
      <Sidebar
        briefBadge={briefBadge}
        tenantName={tenant.name}
        tenantInitial={tenantInitial}
        user={user}
      />
      <main className="dash-main">{children}</main>
    </div>
  );
}
```

- [ ] **Step 3: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors (Sidebar may complain about unknown `user` prop — fixed in Task 4)

- [ ] **Step 4: Commit (after Task 4 to keep tree green)** — deferred until Sidebar is updated.

---

### Task 4: Render operator info in Sidebar

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx`

- [ ] **Step 1: Update Sidebar props + render user footer**

```tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { TenantSwitcher } from './TenantSwitcher';

type NavItem = { href: string; icon: string; label: string; badge?: number };
type NavSection = { title: string; items: NavItem[] };

type SidebarUser = {
  id: number;
  email: string;
  name?: string;
  role: string;
};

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

export function Sidebar({
  briefBadge = 0,
  tenantName,
  tenantInitial,
  user,
}: {
  briefBadge?: number;
  tenantName?: string;
  tenantInitial?: string;
  user?: SidebarUser;
}) {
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
  const initial = (user?.name ?? user?.email ?? '?').charAt(0).toUpperCase();
  const displayName = user?.name ?? user?.email?.split('@')[0] ?? 'Operator';

  return (
    <aside className="dash-sidebar" data-collapsed={collapsed ? 'true' : undefined}>
      <div className="dash-sidebar__top">
        {!collapsed && <TenantSwitcher tenantName={tenantName} tenantInitial={tenantInitial} />}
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
            {!collapsed && <div className="dash-sidebar__section-label">{section.title}</div>}
            {section.items.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-sidebar__item ${active ? 'is-active' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="dash-sidebar__icon" aria-hidden>{item.icon}</span>
                  {!collapsed && <span className="dash-sidebar__label">{item.label}</span>}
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
        {user && (
          <div className="dash-sidebar__operator" title={collapsed ? `${user.email} · ${user.role}` : undefined}>
            <span className="dash-sidebar__operator-avatar" aria-hidden>{initial}</span>
            {!collapsed && (
              <div className="dash-sidebar__operator-info">
                <div className="dash-sidebar__operator-name">{displayName}</div>
                <div className="dash-sidebar__operator-meta">
                  <span className={`pill pill--${user.role === 'admin' ? 'approved' : 'suggested'}`} style={{ fontSize: 9 }}>
                    {user.role}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
        <Link
          href="/dashboard/settings"
          className={`dash-sidebar__item ${pathname?.startsWith('/dashboard/settings') ? 'is-active' : ''}`}
          title={collapsed ? 'Settings' : undefined}
        >
          <span className="dash-sidebar__icon" aria-hidden>⚙️</span>
          {!collapsed && <span className="dash-sidebar__label">Settings</span>}
        </Link>
        <Link
          href="/dashboard/settings?section=members"
          className={`dash-sidebar__item ${pathname?.startsWith('/dashboard/settings') && pathname?.includes('members') ? 'is-active' : ''}`}
          title={collapsed ? 'Account' : undefined}
        >
          <span className="dash-sidebar__icon" aria-hidden>👤</span>
          {!collapsed && <span className="dash-sidebar__label">Account</span>}
        </Link>
        <a
          href="/admin/logout?redirect=/admin/login"
          className="dash-sidebar__item"
          title={collapsed ? 'Sign out' : undefined}
        >
          <span className="dash-sidebar__icon" aria-hidden>↗</span>
          {!collapsed && <span className="dash-sidebar__label">Sign out</span>}
        </a>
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

- [ ] **Step 2: Add operator-block CSS**

Append to `apps/cms/src/app/(frontend)/dashboard/dashboard.css`:

```css
.dash-sidebar__operator {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: var(--surface-2);
  border-radius: var(--radius-lg);
  margin-bottom: 6px;
}

.dash-sidebar[data-collapsed] .dash-sidebar__operator {
  justify-content: center;
  padding: 8px;
}

.dash-sidebar__operator-avatar {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-md);
  background: var(--accent-soft);
  color: var(--accent-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.dash-sidebar__operator-info {
  flex: 1;
  min-width: 0;
}

.dash-sidebar__operator-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dash-sidebar__operator-meta {
  margin-top: 2px;
}
```

- [ ] **Step 3: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Commit Tasks 3 + 4 together**

```bash
git add \
  apps/cms/src/app/\(frontend\)/dashboard/layout.tsx \
  apps/cms/src/app/\(frontend\)/dashboard/_components/Sidebar.tsx \
  apps/cms/src/app/\(frontend\)/dashboard/dashboard.css
git commit -m "feat(dashboard): gate dashboard layout with requireOperator + operator footer"
```

---

### Task 5: Verify

- [ ] **Step 1: Final TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 2: Push**

```bash
git push origin main
```

---

## Self-Review Summary

- ✅ Spec section "Components" → Tasks 1, 2, 3, 4
- ✅ Spec section "Data flow" → covered by Task 3
- ✅ Spec section "Error handling" → covered by Task 2 (redirects)
- ✅ All type names match across tasks: `OperatorContext`, `SidebarUser`, `OPERATOR_ROLES`
- ✅ All file paths are absolute, all code is complete
