'use client';

/**
 * Tenant switcher.
 *
 * v1: a static placeholder that shows the active tenant name.
 * Wire to /api/tenants client-side once the multi-tenant cookie/header
 * lookup is ready.
 */
export function TenantSwitcher() {
  return (
    <button type="button" className="dash-tenant-switcher" aria-label="Switch tenant">
      <span className="dash-tenant-switcher__avatar">A</span>
      <span className="dash-tenant-switcher__name">Acme Corp</span>
      <span className="dash-tenant-switcher__chevron" aria-hidden>⌄</span>
    </button>
  );
}
