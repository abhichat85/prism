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
