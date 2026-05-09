/**
 * Tenant resolution from request hostname.
 *
 * Resolution strategies (in order):
 * 1. Exact domain match (tenant.domain === hostname)
 * 2. Subdomain match (slug.baseDomain matches hostname pattern)
 * 3. x-prism-tenant header override (for API consumers)
 *
 * Results are cached in a simple in-memory Map with 60s TTL to avoid
 * hitting the DB on every request.
 */

export interface ResolvedTenant {
  id: string;
  slug: string;
  domain: string;
  brandColor?: string;
}

const cache = new Map<string, { tenant: ResolvedTenant | null; expiresAt: number }>();
const CACHE_TTL_MS = 60_000;

export function clearTenantCache(): void {
  cache.clear();
}

/**
 * Resolve tenant from hostname. Uses in-memory cache.
 * For middleware use — does NOT require full Payload instance.
 * Instead queries via fetch to internal API or uses a preloaded map.
 *
 * Since Next.js middleware runs on the edge, we keep this simple:
 * parse the hostname against known patterns and set a header for
 * downstream route handlers to pick up.
 */
export function extractTenantSlugFromHostname(
  hostname: string,
  baseDomain?: string,
): string | null {
  // Strip port if present. split() always returns at least one element, so
  // the [0] is non-null — assert to satisfy strict noUncheckedIndexedAccess.
  const host = hostname.split(':')[0]!;

  // If baseDomain is set (e.g. "prism.app"), check for subdomain pattern
  // e.g. "einstein-labs.prism.app" → "einstein-labs"
  if (baseDomain) {
    const base = baseDomain.toLowerCase();
    const h = host.toLowerCase();
    if (h.endsWith(`.${base}`) && h !== base) {
      const sub = h.slice(0, -(base.length + 1));
      // Only single-level subdomains (no dots)
      if (!sub.includes('.')) return sub;
    }
  }

  // localhost with port-based routing for dev: not needed, use header
  return null;
}
