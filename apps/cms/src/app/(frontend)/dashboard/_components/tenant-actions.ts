'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import { requireOperator } from '../_lib/requireOperator';

const TENANT_COOKIE = 'prism-active-tenant';

/**
 * Switch the operator's active tenant by setting a cookie.
 * The cookie is read by `requireOperator` on the next request.
 */
export async function switchTenantAction(tenantId: number): Promise<void> {
  // Verify the user is an operator
  await requireOperator();

  // Verify the target tenant exists and is accessible
  const payload = await getPayload({ config });
  const tenant = await payload.findByID({
    collection: 'tenants',
    id: tenantId,
    overrideAccess: true,
  });

  if (!tenant) {
    throw new Error('Tenant not found.');
  }

  const jar = await cookies();
  jar.set(TENANT_COOKIE, String(tenantId), {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365, // 1 year
  });

  redirect('/dashboard');
}

/**
 * Fetch all tenants the current operator can access.
 */
export async function listTenantsAction(): Promise<
  Array<{ id: number; name: string; slug: string }>
> {
  await requireOperator();
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: 'tenants',
    limit: 100,
    sort: 'name',
    overrideAccess: true,
  });

  return result.docs.map((doc) => ({
    id: doc.id as number,
    name: (doc as { name?: string }).name ?? 'Unnamed',
    slug: (doc as { slug?: string }).slug ?? '',
  }));
}
