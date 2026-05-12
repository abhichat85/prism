import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import config from '@payload-config';
import { isOperator } from './permissions';

export type OperatorContext = {
  user: { id: number; email: string; name?: string; role: string };
  tenant: { id: number; name?: string };
};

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

  const tenantResult = await payload.find({ collection: 'tenants', limit: 1 });
  const tenant = tenantResult.docs[0];
  if (!tenant) {
    throw new Error('No tenant configured. Create one in /admin/collections/tenants.');
  }

  return {
    user: {
      id: user.id as number,
      email: user.email as string,
      name: (user as { name?: string }).name,
      role: user.role as string,
    },
    tenant: {
      id: tenant.id as number,
      name: (tenant as { name?: string }).name,
    },
  };
}
