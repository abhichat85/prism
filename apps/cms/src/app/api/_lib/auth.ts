import config from '@payload-config';
import { headers } from 'next/headers';
import type { Payload } from 'payload';
import { getPayload } from 'payload';

export interface AuthContext {
  payload: Payload;
  user: { id: string | number; role: string } | null;
  tenantId: string | null;
  // The agent key matched a tenant — its ID is here, otherwise null
  agentTenantId: string | null;
}

export async function authenticateAgentRoute(): Promise<AuthContext> {
  const payload = await getPayload({ config });
  const h = await headers();
  const apiKey =
    h.get('x-prism-api-key') ?? h.get('authorization')?.replace(/^Bearer\s+/i, '') ?? null;

  let agentTenantId: string | null = null;
  if (apiKey?.startsWith('prag_')) {
    const { docs } = await payload.find({
      collection: 'tenants',
      where: { agentApiKey: { equals: apiKey } },
      limit: 1,
      depth: 0,
    });
    const t = docs[0] as { id?: string | number } | undefined;
    if (t?.id) agentTenantId = String(t.id);
  }

  // Cookie-authed admin path
  let user: AuthContext['user'] = null;
  // Payload exposes auth via request — for App Router we read the cookie
  const cookieToken = h
    .get('cookie')
    ?.split(';')
    .find((c) => c.trim().startsWith('prism-token='));
  if (cookieToken) {
    try {
      const auth = await payload.auth({ headers: h as never });
      if (auth.user) {
        user = {
          id: (auth.user as { id: string | number }).id,
          role: (auth.user as { role: string }).role,
        };
      }
    } catch {
      // ignore
    }
  }

  const tenantId = h.get('x-prism-tenant') ?? agentTenantId;
  return { payload, user, tenantId, agentTenantId };
}

export function isAuthorized(ctx: AuthContext): boolean {
  return Boolean(ctx.agentTenantId || ctx.user);
}

export function tenantMatches(ctx: AuthContext, docTenant: unknown): boolean {
  // Admins bypass
  if (ctx.user && ctx.user.role === 'admin') return true;
  // Otherwise must match agent tenant
  if (!ctx.agentTenantId) return false;
  const tid =
    typeof docTenant === 'object' && docTenant !== null
      ? String((docTenant as { id?: unknown }).id ?? docTenant)
      : String(docTenant ?? '');
  return tid === ctx.agentTenantId;
}
