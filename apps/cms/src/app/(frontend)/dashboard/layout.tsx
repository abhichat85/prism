import type { ReactNode } from 'react';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Sidebar } from './_components/Sidebar';
import { requireOperator } from './_lib/requireOperator';
import './dashboard.css';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, tenant } = await requireOperator();

  let briefBadge = 0;
  let tenants: Array<{ id: number; name: string; slug: string }> = [];

  try {
    const payload = await getPayload({ config });
    const [briefResult, tenantResult] = await Promise.all([
      payload.find({
        collection: 'content-briefs',
        where: { status: { equals: 'suggested' } },
        limit: 0,
      }),
      payload.find({
        collection: 'tenants',
        limit: 100,
        sort: 'name',
        overrideAccess: true,
      }),
    ]);
    briefBadge = briefResult.totalDocs ?? 0;
    tenants = tenantResult.docs.map((doc) => ({
      id: doc.id as number,
      name: (doc as { name?: string }).name ?? 'Unnamed',
      slug: (doc as { slug?: string }).slug ?? '',
    }));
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
        tenants={tenants}
        currentTenantId={tenant.id}
        user={user}
      />
      <main className="dash-main">{children}</main>
    </div>
  );
}
