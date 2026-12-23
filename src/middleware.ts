import { defineMiddleware } from 'astro:middleware';
import { isAdminAuthenticated } from './utils/auth';

/**
 * Routes that must stay reachable without an admin session.
 * Everything under /api is authenticated by default (e.g. /api/optimize-resume,
 * /api/resume-config) — EXCEPT public project demo media assets (/api/project-demo/*)
 * and read-only GET /api/resume-data.
 */
const PUBLIC_PATHS = new Set<string>([
  '/admin/login',
  '/admin/logout'
]);

function isPublicRoute(pathname: string, method: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  // Project demo screenshots and gifs are public assets
  if (pathname.startsWith('/api/project-demo/')) return true;
  // Read-only public resume data endpoint
  if (pathname === '/api/resume-data' && method === 'GET') return true;
  return false;
}

const CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net",
  "font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://raw.githubusercontent.com https://api.github.com https://gist.githubusercontent.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "form-action 'self'"
].join('; ');

export const onRequest = defineMiddleware(async (context, next) => {
  // Static/prerendered pages have no server session or cookies to inspect.
  if (context.isPrerendered) {
    return next();
  }

  const pathname = new URL(context.request.url).pathname;
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isApiRoute = pathname === '/api' || pathname.startsWith('/api/');
  const isPublic = isPublicRoute(pathname, context.request.method);

  if (isPublic) {
    // Already signed in? Skip the login form.
    if (pathname === '/admin/login' && context.request.method === 'GET' && isAdminAuthenticated(context.cookies)) {
      return context.redirect('/admin');
    }
  } else if (isAdminRoute || isApiRoute) {
    const authenticated = isAdminAuthenticated(context.cookies);
    if (!authenticated) {
      if (isApiRoute) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return context.redirect('/admin/login');
    }
  }

  const response = await next();

  // Baseline Security Headers on all HTTP responses:
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (import.meta.env.PROD) {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (!response.headers.has('Content-Security-Policy')) {
    response.headers.set('Content-Security-Policy', CSP_POLICY);
  }

  // Edge and Browser Caching Optimization:
  // Public HTML routes (non-admin, non-API) are cached at the edge with stale-while-revalidate.
  if (!isAdminRoute && !isApiRoute && context.request.method === 'GET') {
    if (response.status === 200 && !response.headers.has('Cache-Control')) {
      response.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      response.headers.set('CDN-Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
      response.headers.set('Vercel-CDN-Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
    }
  } else if ((isAdminRoute || isApiRoute) && !pathname.startsWith('/api/project-demo/')) {
    if (!response.headers.has('Cache-Control')) {
      response.headers.set('Cache-Control', 'private, no-store');
    }
  }

  return response;
});
