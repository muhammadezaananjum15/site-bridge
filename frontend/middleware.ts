import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { hasRoleAccess } from './lib/edge-safe.js';

export const config = {
  matcher: ['/dashboard/:path*'],
};

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('sitebridge_session')?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  const backend = process.env.AUTH_BACKEND_URL;
  const role = request.cookies.get('sitebridge_role')?.value;

  if (path === '/dashboard' && role) {
    const target = role === 'admin' ? '/dashboard/admin' : role === 'labor' ? '/dashboard/labor' : '/dashboard/contractor';
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (role && !hasRoleAccess(path,role)) {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }
  return NextResponse.next();
}
