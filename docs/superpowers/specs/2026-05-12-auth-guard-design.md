# Operator Dashboard Auth Guard — Design

**Date:** 2026-05-12
**Status:** Approved
**Owner:** Operator dashboard

## Goal

Gate every `/dashboard/*` route behind a logged-in Payload author with role `admin` or `editor`. Unauthenticated visitors are redirected to the Payload admin login flow with a `next` param. Authors with insufficient roles (`author`, `viewer`) are redirected to `/admin` with an error param.

## Non-goals

- Multi-factor auth (already planned for Phase 4 on the `authors` collection)
- Clerk integration for the operator shell (Clerk gates product routes, not operator)
- Tenant-switching UI (single-tenant for this iteration)
- A custom login page — reuse Payload's existing `/admin/login`
- Per-route permission granularity (route-level checks within the dashboard are out of scope; the layout-level gate is enough for now)

## Architecture

Layout-based RSC check, not Edge middleware. The Payload SDK can't run in Edge runtime, so a Node-runtime layout gives us a single chokepoint with full Payload access for the role check. Unauthenticated requests pay at most one server roundtrip before redirect.

```
GET /dashboard/<anything>
  → DashboardLayout (RSC, Node runtime)
    → requireOperator()
      → cookies().get('prism-token')
      → payload.auth({ headers })
      → if !user OR role ∉ {admin, editor}:
          redirect('/admin/login?next=<encoded path>')
      → return { user, tenant }
    → render Sidebar (with user) + main
```

## Components

### `apps/cms/src/app/(frontend)/dashboard/_lib/permissions.ts`

```ts
export const OPERATOR_ROLES = ['admin', 'editor'] as const;
export type OperatorRole = (typeof OPERATOR_ROLES)[number];

export function isOperator(role: string | undefined): role is OperatorRole {
  return typeof role === 'string' && (OPERATOR_ROLES as readonly string[]).includes(role);
}
```

### `apps/cms/src/app/(frontend)/dashboard/_lib/requireOperator.ts`

Single-purpose server-only helper. No props. Returns the operator context, or redirects on failure.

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
    redirect(`/admin?error=insufficient-role`);
  }

  // Single-tenant resolution (matches existing dashboard pattern)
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
    tenant: { id: tenant.id as number, name: (tenant as { name?: string }).name },
  };
}
```

### Updated `dashboard/layout.tsx`

```tsx
import { requireOperator } from './_lib/requireOperator';

export default async function DashboardLayout({ children }) {
  const { user, tenant } = await requireOperator();
  const briefBadge = await getBriefBadge();
  return (
    <div className="dash-shell">
      <Sidebar
        briefBadge={briefBadge}
        tenantName={tenant.name}
        tenantInitial={(tenant.name ?? 'M').charAt(0).toUpperCase()}
        user={user}
      />
      <main className="dash-main">{children}</main>
    </div>
  );
}
```

The existing tenant fetch is replaced by the one inside `requireOperator()`. Brief-badge fetch remains separate (different concern, can stay inline).

### Updated `Sidebar.tsx`

New "Operator" footer block at the bottom of the sidebar, between `Account` and `Admin (editors)`:
- Avatar circle (first letter of name or email, accent background)
- Name + email (truncated)
- Role pill (`admin` / `editor`)
- "Sign out" link → `/admin/logout?redirect=/admin/login`

When collapsed, render only the avatar with `title` attribute showing email + role.

## Data flow

```
Request
  → Next.js routing
  → DashboardLayout (RSC, Node)
    → requireOperator()
      → payload.auth(cookie) → user
      → role check
      → first-tenant lookup
    → render or redirect
```

## Error handling

| Condition | Behavior |
|---|---|
| Missing cookie | `redirect('/admin/login?next=<path>')` |
| Invalid/expired cookie | Payload `auth()` returns `{ user: null }` → same redirect |
| Valid user, insufficient role | `redirect('/admin?error=insufficient-role')` |
| No tenant configured | Throw `Error` (caught by Next.js error boundary) |
| Payload connection failure | Re-throw |

## Testing

**Unit (no Payload):**
- `isOperator('admin')` → `true`
- `isOperator('editor')` → `true`
- `isOperator('author')` → `false`
- `isOperator('viewer')` → `false`
- `isOperator(undefined)` → `false`

**Integration (with Payload):**
- Visit `/dashboard` without cookie → 307 to `/admin/login?next=%2Fdashboard`
- Visit `/dashboard/briefs` without cookie → 307 to `/admin/login?next=%2Fdashboard%2Fbriefs`
- Visit with viewer-role cookie → 307 to `/admin?error=insufficient-role`
- Visit with admin cookie → 200, sidebar renders user.email + admin pill

## Files touched

**New (2):**
- `apps/cms/src/app/(frontend)/dashboard/_lib/permissions.ts`
- `apps/cms/src/app/(frontend)/dashboard/_lib/requireOperator.ts`

**Modified (2):**
- `apps/cms/src/app/(frontend)/dashboard/layout.tsx` — call `requireOperator`, pass user to Sidebar
- `apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx` — accept `user` prop, render footer block

## Dependencies on other specs

None. This spec is the foundation that **Design 3 (Agent Execution)** relies on for the `requireOperator()` check inside `runAgentAction`.

## Open questions

None.
