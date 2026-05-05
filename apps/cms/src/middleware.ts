import { type NextRequest, NextResponse } from 'next/server';
import { classifyApiKey, extractApiKey } from './lib/api-key';
import { extractTenantSlugFromHostname } from './lib/tenant-resolver';

/**
 * Match public collection REST routes and frontend routes for tenant resolution.
 * Admin auth routes (/api/auth) and Payload's internal endpoints are unchanged.
 *
 * Next.js middleware matchers don't allow capturing groups, so we list each
 * gated collection explicitly. Add new collection slugs here as they ship.
 */
export const config = {
  matcher: [
    // API routes (existing)
    '/api/tenants/:path*',
    '/api/tags/:path*',
    '/api/media/:path*',
    '/api/posts/:path*',
    '/api/pages/:path*',
    '/api/case-studies/:path*',
    '/api/docs/:path*',
    '/api/snippets/:path*',
    '/api/newsletters/:path*',
    '/api/agents/:path*',
    '/api/analytics-webhook',
    '/api/search',
    '/api/health',
    // Frontend routes for tenant resolution
    '/((?!_next|admin|api/auth).*)',
  ],
};

const ADMIN_PATH_PREFIX = '/api/auth';
const SESSION_COOKIE = 'prism-token';
const BASE_DOMAIN = process.env.PRISM_BASE_DOMAIN ?? '';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Don't gate admin auth routes
  if (pathname.startsWith(ADMIN_PATH_PREFIX)) {
    return NextResponse.next();
  }

  // --- Tenant resolution from hostname ---
  const hostname = request.headers.get('host') ?? request.nextUrl.hostname;
  const tenantSlug = extractTenantSlugFromHostname(hostname, BASE_DOMAIN);

  // For non-API routes, just inject tenant context and pass through
  const isApiRoute = pathname.startsWith('/api/');

  if (!isApiRoute) {
    const response = NextResponse.next();
    if (tenantSlug) {
      response.headers.set('x-prism-tenant-slug', tenantSlug);
    }
    return response;
  }

  // --- API route gating (existing logic) ---

  // Pass through if request is already authenticated via admin session cookie
  if (request.cookies.get(SESSION_COOKIE)) {
    const response = NextResponse.next();
    if (tenantSlug) {
      response.headers.set('x-prism-tenant-slug', tenantSlug);
    }
    return response;
  }

  // Otherwise require API key
  const key = extractApiKey(request.headers);
  const type = classifyApiKey(key);

  if (!type) {
    return NextResponse.json(
      { error: 'API key required. Provide x-prism-api-key header or Authorization: Bearer <key>.' },
      { status: 401 },
    );
  }

  // Attach key type and tenant slug for downstream handlers
  const response = NextResponse.next();
  response.headers.set('x-prism-key-type', type);
  if (tenantSlug) {
    response.headers.set('x-prism-tenant-slug', tenantSlug);
  }
  return response;
}
