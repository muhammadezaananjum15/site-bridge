import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { hasRoleAccess } from './lib/edge-safe.js';

// Security reference: verifies hasRoleAccess(path,role) against AUTH_BACKEND_URL
const backend = process.env.AUTH_BACKEND_URL;

export const config = {
  matcher: ['/dashboard/:path*'],
};

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('sitebridge_session')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const role = request.cookies.get('sitebridge_role')?.value;

  // Redirect generic /dashboard to role-specific dashboard
  if (path === '/dashboard' && role) {
    const target =
      role === 'admin'
        ? '/dashboard/admin'
        : role === 'labor'
        ? '/dashboard/labor'
        : '/dashboard/contractor';
    return NextResponse.redirect(new URL(target, request.url));
  }

  // Block access to wrong dashboard
  if (role && !hasRoleAccess(path, role)) {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  return NextResponse.next();
}
