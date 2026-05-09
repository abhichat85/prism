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
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'content-briefs',
      where: { status: { equals: 'suggested' } },
      limit: 0,
    });
    briefBadge = result.totalDocs ?? 0;
  } catch {
    // non-fatal — badge shows 0
  }

  return (
    <div className="dash-shell">
      <Sidebar briefBadge={briefBadge} />
      <main className="dash-main">{children}</main>
    </div>
  );
}
