import { describe, expect, it } from 'vitest';
import { extractTenantSlugFromHostname } from './tenant-resolver';

describe('extractTenantSlugFromHostname', () => {
  const baseDomain = 'prism.app';

  it('extracts subdomain slug from hostname', () => {
    expect(extractTenantSlugFromHostname('einstein-labs.prism.app', baseDomain)).toBe('einstein-labs');
  });

  it('returns null for bare base domain', () => {
    expect(extractTenantSlugFromHostname('prism.app', baseDomain)).toBeNull();
  });

  it('returns null for multi-level subdomain', () => {
    expect(extractTenantSlugFromHostname('a.b.prism.app', baseDomain)).toBeNull();
  });

  it('strips port before matching', () => {
    expect(extractTenantSlugFromHostname('my-site.prism.app:3000', baseDomain)).toBe('my-site');
  });

  it('is case-insensitive', () => {
    expect(extractTenantSlugFromHostname('MyTenant.PRISM.APP', baseDomain)).toBe('mytenant');
  });

  it('returns null when no base domain configured', () => {
    expect(extractTenantSlugFromHostname('einstein-labs.prism.app', '')).toBeNull();
    expect(extractTenantSlugFromHostname('einstein-labs.prism.app', undefined)).toBeNull();
  });

  it('returns null for localhost', () => {
    expect(extractTenantSlugFromHostname('localhost:3000', baseDomain)).toBeNull();
  });

  it('handles trailing dot in hostname', () => {
    // DNS allows trailing dots; strip them
    expect(extractTenantSlugFromHostname('tenant.prism.app.', baseDomain)).toBeNull();
  });
});
