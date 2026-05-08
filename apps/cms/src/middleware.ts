import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { type NextRequest, NextResponse } from 'next/server';
import { classifyApiKey, extractApiKey } from './lib/api-key';
import { extractTenantSlugFromHostname } from './lib/tenant-resolver';

/**
 * Combined middleware:
 *   1. Clerk gates the product UI (anything under /dashboard, /app, /onboarding).
 *   2. Existing tenant resolution + API-key auth for /api/* routes.
 *   3. /admin keeps Payload's own auth (unchanged).
 *
 * Anything else (marketing-style pages on the CMS host, sign-in/up, root)
 * is public and just gets tenant-slug attached for SSR contexts.
 *
 * If Clerk keys aren't set (placeholder values), Clerk gating is bypassed so
 * the rest of the stack still runs in dev. Drop real Clerk keys into
 * .env.local to enable full auth.
 */
const PRODUCT_ROUTE = createRouteMatcher(['/dashboard(.*)', '/app(.*)', '/onboarding(.*)']);
const PUBLIC_ROUTE = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks/clerk',
]);

const SESSION_COOKIE = 'prism-token';
const BASE_DOMAIN = process.env.PRISM_BASE_DOMAIN ?? '';

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
const CLERK_ENABLED = CLERK_KEY.startsWith('pk_') && !CLERK_KEY.includes('REPLACE_ME');

/**
 * Tenant + API-key resolution shared by both code paths (Clerk-on / Clerk-off).
 */
function tenantAndApiKeyMiddleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get('host') ?? request.nextUrl.hostname;
  const tenantSlug = extractTenantSlugFromHostname(hostname, BASE_DOMAIN);

  // Payload admin & its auth API: untouched
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // API routes: existing API-key gating
  if (pathname.startsWith('/api/')) {
    if (request.cookies.get(SESSION_COOKIE)) {
      const response = NextResponse.next();
      if (tenantSlug) response.headers.set('x-prism-tenant-slug', tenantSlug);
      return response;
    }
    const key = extractApiKey(request.headers);
    const type = classifyApiKey(key);
    if (!type) {
      return NextResponse.json(
        {
          error:
            'API key required. Provide x-prism-api-key header or Authorization: Bearer <key>.',
        },
        { status: 401 },
      );
    }
    const response = NextResponse.next();
    response.headers.set('x-prism-key-type', type);
    if (tenantSlug) response.headers.set('x-prism-tenant-slug', tenantSlug);
    return response;
  }

  // Frontend pages: pass through with tenant header
  const response = NextResponse.next();
  if (tenantSlug) response.headers.set('x-prism-tenant-slug', tenantSlug);
  return response;
}

/**
 * Clerk-aware middleware (real keys present).
 */
const clerkAwareMiddleware = clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;

  // Payload admin keeps its own auth
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // Product routes require Clerk auth
  if (PRODUCT_ROUTE(request)) {
    await auth.protect(); // redirects to /sign-in if not authed
  }

  // Tenant + API-key path
  if (pathname.startsWith('/api/') && !PUBLIC_ROUTE(request)) {
    // Allow API access if signed in via Clerk
    const { userId } = await auth();
    if (userId) {
      const hostname = request.headers.get('host') ?? request.nextUrl.hostname;
      const tenantSlug = extractTenantSlugFromHostname(hostname, BASE_DOMAIN);
      const response = NextResponse.next();
      response.headers.set('x-prism-clerk-user-id', userId);
      if (tenantSlug) response.headers.set('x-prism-tenant-slug', tenantSlug);
      return response;
    }
  }

  return tenantAndApiKeyMiddleware(request);
});

export default CLERK_ENABLED ? clerkAwareMiddleware : tenantAndApiKeyMiddleware;

export const config = {
  matcher: [
    // Skip Next internals and static files
    '/((?!_next|.*\\..*).*)',
    // Always run on API routes
    '/api/(.*)',
  ],
};
