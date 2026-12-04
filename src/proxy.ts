import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';
import { comingSoonOn, isAlwaysOpen, previewCookie } from '@/lib/coming-soon';

/**
 * 1. Coming soon mode: hide the public site unless the visitor has the private preview cookie.
 * 2. Fast first gate for the DMS: no session cookie → send to the admin login page.
 *    Real role checks happen on the server in requireStaff() / requireUser().
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') return NextResponse.next();
    if (!getSessionCookie(request)) {
      const url = new URL('/admin/login', request.url);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (!comingSoonOn || isAlwaysOpen(pathname)) return NextResponse.next();

  const key = process.env.SITE_PREVIEW_KEY;
  if (key && searchParams.get('preview') === key) {
    const clean = new URL(request.url);
    clean.searchParams.delete('preview');
    const res = NextResponse.redirect(clean);
    res.cookies.set(previewCookie, key, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 60 });
    return res;
  }
  if (key && request.cookies.get(previewCookie)?.value === key) return NextResponse.next();

  const res = NextResponse.rewrite(new URL('/coming-soon', request.url));
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export const config = {
  // everything except Next's static files and files with an extension (images, fonts, robots.txt, sitemap.xml)
  matcher: ['/((?!_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)'],
};
