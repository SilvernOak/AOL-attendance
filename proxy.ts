import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_COOKIE_NAME, isValidAdminCookie } from './lib/auth';

export async function proxy(request: NextRequest) {
  const cookieValue = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const authorized = await isValidAdminCookie(cookieValue);

  if (authorized) {
    return NextResponse.next();
  }

  // Block unauthorized calls to organizer APIs
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Redirect unauthorized visitors to /login and remember where they wanted to go
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/', '/events/:path*', '/scan/:path*', '/api/events/:path*', '/api/checkin/:path*'],
};