'use client';

export function TenantSwitcher({
  tenantName = 'My workspace',
  tenantInitial = 'M',
}: {
  tenantName?: string;
  tenantInitial?: string;
}) {
  return (
    <button type="button" className="dash-tenant-switcher" aria-label="Switch tenant">
      <span className="dash-tenant-switcher__avatar">{tenantInitial}</span>
      <span className="dash-tenant-switcher__name">{tenantName}</span>
      <span className="dash-tenant-switcher__chevron" aria-hidden>⌄</span>
    </button>
  );
}
