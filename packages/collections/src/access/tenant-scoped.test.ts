import { describe, expect, it } from 'vitest';
import { tenantScopedRead, tenantScopedWrite } from './tenant-scoped';

type AccessArgs = Parameters<typeof tenantScopedRead>[0];

describe('tenantScopedRead', () => {
  it('returns true (public read) when no user', () => {
    const result = tenantScopedRead({ req: { user: null } } as unknown as AccessArgs);
    expect(result).toBe(true);
  });

  it('returns true (full read) when user is admin', () => {
    const result = tenantScopedRead({
      req: { user: { id: '1', role: 'admin' } },
    } as unknown as AccessArgs);
    expect(result).toBe(true);
  });

  it('returns a query filtering by user tenants for non-admin', () => {
    const result = tenantScopedRead({
      req: { user: { id: '1', role: 'editor', tenants: ['t1', 't2'] } },
    } as unknown as AccessArgs);
    expect(result).toEqual({ tenant: { in: ['t1', 't2'] } });
  });

  it('returns false when user has no tenants assigned', () => {
    const result = tenantScopedRead({
      req: { user: { id: '1', role: 'editor', tenants: [] } },
    } as unknown as AccessArgs);
    expect(result).toBe(false);
  });
});

describe('tenantScopedWrite', () => {
  it('returns false when no user', () => {
    expect(tenantScopedWrite({ req: { user: null } } as unknown as AccessArgs)).toBe(false);
  });

  it('returns false for viewer role', () => {
    expect(
      tenantScopedWrite({
        req: { user: { id: '1', role: 'viewer', tenants: ['t1'] } },
      } as unknown as AccessArgs),
    ).toBe(false);
  });

  it('returns true for admin', () => {
    expect(
      tenantScopedWrite({
        req: { user: { id: '1', role: 'admin' } },
      } as unknown as AccessArgs),
    ).toBe(true);
  });

  it('returns tenant filter for editor with tenants', () => {
    expect(
      tenantScopedWrite({
        req: { user: { id: '1', role: 'editor', tenants: ['t1'] } },
      } as unknown as AccessArgs),
    ).toEqual({ tenant: { in: ['t1'] } });
  });

  it('extracts ids from tenant relationship objects', () => {
    expect(
      tenantScopedWrite({
        req: {
          user: { id: '1', role: 'editor', tenants: [{ id: 't1' }, { id: 't2' }] },
        },
      } as unknown as AccessArgs),
    ).toEqual({ tenant: { in: ['t1', 't2'] } });
  });
});
