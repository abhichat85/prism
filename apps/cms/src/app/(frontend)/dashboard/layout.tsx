import type { ReactNode } from 'react';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Sidebar } from './_components/Sidebar';
import './dashboard.css';

/**
 * Operator dashboard shell. Async so it can fetch the sidebar badge count
 * (suggested briefs) before rendering.
 */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  let briefBadge = 0;
  let tenantName = 'My workspace';
  let tenantInitial = 'M';
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'content-briefs',
      where: { status: { equals: 'suggested' } },
      limit: 0,
    });
    briefBadge = result.totalDocs ?? 0;

    const tenantResult = await payload.find({
      collection: 'tenants',
      limit: 1,
    });
    const firstTenant = tenantResult.docs[0] as { name?: string } | undefined;
    if (firstTenant?.name) {
      tenantName = firstTenant.name;
      tenantInitial = firstTenant.name.charAt(0).toUpperCase();
    }
  } catch {
    // non-fatal — badge shows 0
  }

  return (
    <div className="dash-shell">
      <Sidebar briefBadge={briefBadge} tenantName={tenantName} tenantInitial={tenantInitial} />
      <main className="dash-main">{children}</main>
    </div>
  );
}
