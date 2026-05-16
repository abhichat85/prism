import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import { isOperator } from './permissions';

export type OperatorContext = {
  user: { id: number; email: string; name?: string; role: string };
  tenant: { id: number; name?: string };
};

const TENANT_COOKIE = 'prism-active-tenant';

export async function requireOperator(opts?: { next?: string }): Promise<OperatorContext> {
  const hdrs = await headers();
  const payload = await getPayload({ config });

  const { user } = await payload.auth({ headers: hdrs });

  if (!user) {
    const next = opts?.next ?? '/dashboard';
    redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  }

  if (!isOperator(user.role)) {
    redirect('/admin?error=insufficient-role');
  }

  // Check for an active-tenant cookie
  const jar = await cookies();
  const preferredId = jar.get(TENANT_COOKIE)?.value;

  let tenant: { id: number; name?: string } | undefined;

  if (preferredId) {
    try {
      const doc = await payload.findByID({
        collection: 'tenants',
        id: Number(preferredId),
        overrideAccess: true,
      });
      if (doc) {
        tenant = {
          id: doc.id as number,
          name: (doc as { name?: string }).name,
        };
      }
    } catch {
      // cookie points to a deleted/invalid tenant — fall through to default
    }
  }

  if (!tenant) {
    const tenantResult = await payload.find({ collection: 'tenants', limit: 1 });
    const firstTenant = tenantResult.docs[0];
    if (!firstTenant) {
      throw new Error('No tenant configured. Create one in /admin/collections/tenants.');
    }
    tenant = {
      id: firstTenant.id as number,
      name: (firstTenant as { name?: string }).name,
    };
  }

  return {
    user: {
      id: user.id as number,
      email: user.email as string,
      name: (user as { name?: string }).name,
      role: user.role as string,
    },
    tenant,
  };
}
