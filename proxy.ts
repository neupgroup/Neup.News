import { NextResponse, type NextRequest } from 'next/server';
import { buildPublicAppUrl } from '@neup/core/helpers/link/url';
import { verifyNeupIdToken } from '@neup/logica/account/token/verify';

type NeupIdPayload = { aid?: string; nid?: string; neupid?: string; guest?: boolean | number };

const NEUPID_BASE = 'https://neupgroup.com/account';
const BRIDGE_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
const BRIDGE_HEADERS = 'Content-Type, Authorization, X-Requested-With';

// Remove the configured Next.js base path before matching app routes.
function getAppPathname(pathname: string): string {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');
  if (basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))) {
    return pathname.slice(basePath.length) || '/';
  }
  return pathname;
}

// Keep bridge routes reachable to external clients and expose their CORS policy.
function withBridgeCors(response: NextResponse): NextResponse {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', BRIDGE_METHODS);
  response.headers.set('Access-Control-Allow-Headers', BRIDGE_HEADERS);
  response.headers.set('Access-Control-Max-Age', '86400');
  return response;
}

// Match bridge URLs with and without the deployed app base path.
function isBridgePath(pathname: string): boolean {
  return pathname.startsWith('/bridge/');
}

// Send the user through NeupID and return them to the requested app location.
function redirectToNeupId(request: NextRequest, appPathname: string): NextResponse {
  const destination = new URL(`${NEUPID_BASE}/auth/start`);
  const returnPath = `${appPathname}${request.nextUrl.search}`;
  const returnUrl = buildPublicAppUrl(request, returnPath);
  if (returnUrl) destination.searchParams.set('authenticatesTo', returnUrl);
  return NextResponse.redirect(destination);
}

// Verify NeupID sessions and protect newsroom pages.
export default async function proxy(request: NextRequest) {
  const pathname = getAppPathname(request.nextUrl.pathname);

  if (pathname.startsWith('/sitemap') || pathname.startsWith('/robots.txt')) return NextResponse.next();
  if (isBridgePath(pathname)) {
    if (request.method === 'OPTIONS') return withBridgeCors(new NextResponse(null, { status: 204 }));
    return withBridgeCors(NextResponse.next());
  }
  if (pathname.startsWith('/_next') || pathname === '/favicon.ico' || pathname.startsWith('/.well-known')) return NextResponse.next();

  const forwardedProtocol = request.headers.get('x-forwarded-proto');
  const secure = forwardedProtocol === 'https' || request.nextUrl.protocol === 'https:';
  if (!secure && process.env.NODE_ENV === 'production') {
    const destination = new URL('https://neupgroup.com/account/auth/unsecure');
    destination.searchParams.set('redirectsTo', buildPublicAppUrl(request, `${pathname}${request.nextUrl.search}`));
    return NextResponse.redirect(destination);
  }

  const rawToken = request.cookies.get('auth')?.value?.trim()
    || request.cookies.get('auth_account')?.value?.trim();
  const result = rawToken
    ? await verifyNeupIdToken(rawToken)
    : { valid: false as const, reason: 'missing_token' };
  const payload = result.valid ? result.payload as NeupIdPayload : null;
  const authenticated = Boolean(payload?.aid && payload.guest !== true && payload.guest !== 1);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-next-pathname', pathname);
  requestHeaders.delete('x-auth');
  requestHeaders.delete('x-account-id');
  requestHeaders.delete('x-account-nid');
  requestHeaders.delete('x-account-guest');
  if (authenticated && payload && rawToken) {
    requestHeaders.set('x-auth', rawToken);
    requestHeaders.set('x-account-id', payload.aid!);
    requestHeaders.set('x-account-nid', payload.nid || payload.neupid || '');
    requestHeaders.set('x-account-guest', '0');
  }

  if (pathname.startsWith('/manage') && !authenticated) return redirectToNeupId(request, pathname);

  if (pathname.startsWith('/manage') && authenticated && payload?.aid && !request.nextUrl.searchParams.has('account')) {
    const destination = request.nextUrl.clone();
    destination.searchParams.set('account', payload.aid);
    return NextResponse.redirect(destination);
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/((?!_next(?:/.*)?|robots\\.txt$|sitemap\\.xml$|sitemap(?:/.*)?|favicon\\.ico$|humans\\.txt$|\\.well-known(?:/.*)?).*)'],
};
