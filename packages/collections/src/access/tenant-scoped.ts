import type { Access, Where } from 'payload';

interface PrismUser {
  id: string;
  role: 'admin' | 'editor' | 'author' | 'viewer';
  tenants?: Array<string | { id: string }>;
}

const extractTenantIds = (user: PrismUser): string[] => {
  if (!user.tenants) return [];
  return user.tenants.map((t) => (typeof t === 'string' ? t : t.id));
};

/**
 * Read access for tenant-scoped collections.
 *
 * - No user → public read (true)
 * - Admin → full read (true)
 * - Otherwise → filter by user's assigned tenants (Where query)
 * - User with no tenants → no read (false)
 */
export const tenantScopedRead: Access = ({ req: { user } }) => {
  if (!user) return true;
  const u = user as unknown as PrismUser;
  if (u.role === 'admin') return true;
  const tenantIds = extractTenantIds(u);
  if (tenantIds.length === 0) return false;
  return { tenant: { in: tenantIds } } as Where;
};

/**
 * Write access (create/update/delete) for tenant-scoped collections.
 *
 * - No user → false (must be authenticated)
 * - Viewer role → false (read-only)
 * - Admin → full write (true)
 * - Otherwise → restricted to user's assigned tenants (Where query)
 */
export const tenantScopedWrite: Access = ({ req: { user } }) => {
  if (!user) return false;
  const u = user as unknown as PrismUser;
  if (u.role === 'viewer') return false;
  if (u.role === 'admin') return true;
  const tenantIds = extractTenantIds(u);
  if (tenantIds.length === 0) return false;
  return { tenant: { in: tenantIds } } as Where;
};
