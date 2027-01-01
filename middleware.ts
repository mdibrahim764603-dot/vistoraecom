import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET || 'vistora-admin-secret-key-2024'
);
const AUTH_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'change-this-secret-in-production'
);
const ADMIN_COOKIE = 'admin_token';
const AUTH_COOKIE  = 'auth_token';

const PUBLIC_PREFIXES = [
  '/_next', '/favicon', '/images', '/static', '/public',
  '/api/admin/auth',   // admin login/logout
  '/api/auth',         // customer auth
  '/api/products',     // public product listing (category pages)
  '/api/categories',   // public category listing
  '/api/hero',         // public hero slides
  '/api/faq',          // public FAQ listing
  '/api/collection',   // public collection items
  '/api/live-slider',  // public live slider slides
  '/api/about',        // public about content
  '/api/video-section',   // public video section config
  '/api/marquee-config',  // public marquee ticker config
  '/api/stats-config',    // public stats section config
  '/api/services-config', // public services section config
  '/api/footer',                  // public footer config (whatsapp, call numbers)
  '/api/category-video-section', // public category video section
  '/api/branding',               // public site logo configuration
  '/api/tracking-config',        // public Facebook Pixel configuration
  '/api/meta/capi',              // public browser-to-server conversion events
  '/api/analytics/track',        // public visitor & live user analytics tracking
  '/robots.txt',                 // search engine crawl rules
  '/sitemap.xml',                // search engine URL index
  '/api/reviews',                // public product reviews
  '/admin/login',      // admin login page itself
  '/category',         // category browsing pages
];

const PUBLIC_EXT = /\.(jpg|jpeg|png|webp|gif|svg|ico|avif|mp4|woff2?|ttf|otf)$/i;

const PUBLIC_PAGES = ['/', '/products', '/cart', '/checkout', '/order-success', '/login', '/register', '/about', '/services', '/our-story', '/upcoming', '/blogs', '/news-and-pr'];

async function verifyToken(token: string, key: Uint8Array) {
  try { await jwtVerify(token, key); return true; } catch { return false; }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PREFIXES.some(p => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  if (pathname === '/api/orders' && req.method === 'POST') {
    return NextResponse.next();
  }

  if (PUBLIC_EXT.test(pathname)) {
    return NextResponse.next();
  }

  const isAdminPage = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isOrdersApi = pathname === '/api/orders' || pathname.startsWith('/api/orders/');
  const isAdminApi  = pathname.startsWith('/api/admin/') || isOrdersApi;

  if (isAdminPage || isAdminApi) {
    if (pathname === '/admin/login') return NextResponse.next();

    const adminToken = req.cookies.get(ADMIN_COOKIE)?.value;
    const isAdmin = adminToken ? await verifyToken(adminToken, SESSION_SECRET) : false;

    if (!isAdmin) {
      if (isAdminApi) {
        return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
      }
      const url = new URL('/admin/login', req.url);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (PUBLIC_PAGES.some(p => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next();
  }

  const token = req.cookies.get(AUTH_COOKIE)?.value;
  const isAuthenticated = token ? await verifyToken(token, AUTH_SECRET) : false;

  if ((pathname === '/login' || pathname === '/register') && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  if (!isAuthenticated) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
