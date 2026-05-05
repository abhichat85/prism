import { type NextRequest, NextResponse } from 'next/server';
import { classifyApiKey, extractApiKey } from './lib/api-key';

/**
 * Match public collection REST routes only. Admin auth routes (/api/auth)
 * and Payload's internal endpoints are unchanged.
 *
 * Next.js middleware matchers don't allow capturing groups, so we list each
 * gated collection explicitly. Add new collection slugs here as they ship.
 */
export const config = {
  matcher: [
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
  ],
};

const ADMIN_PATH_PREFIX = '/api/auth';
const SESSION_COOKIE = 'prism-token';

export function middleware(request: NextRequest) {
  // Don't gate admin auth routes
  if (request.nextUrl.pathname.startsWith(ADMIN_PATH_PREFIX)) {
    return NextResponse.next();
  }

  // Pass through if request is already authenticated via admin session cookie
  if (request.cookies.get(SESSION_COOKIE)) {
    return NextResponse.next();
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

  // Attach key type for downstream handlers
  const response = NextResponse.next();
  response.headers.set('x-prism-key-type', type);
  return response;
}
