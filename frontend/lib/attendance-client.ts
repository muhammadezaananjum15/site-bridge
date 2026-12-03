'use server';

import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { backendFetch, sessionCookie } from './auth-server';
import { sameOrigin } from './security.js';

export async function forwardBackend(request: NextRequest, path: string, method: 'GET' | 'POST') {
  if (method === 'POST' && !sameOrigin(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const body = method === 'POST' ? await request.text() : undefined;
  if (body && body.length > 6_000_000) return NextResponse.json({ error: 'Request payload is too large.' }, { status: 413 });
  try {
    const upstream = await backendFetch(`../${path}`, {
      method,
      headers: { cookie: `${sessionCookie}=${token}`, origin: request.headers.get('origin') || '' , ...(body ? { 'content-type': 'application/json' } : {}) },
      body,
      signal: AbortSignal.timeout(30000),
    });
    const result = await upstream.json().catch(() => ({}));
    return NextResponse.json(result, { status: upstream.status });
  } catch {
    return NextResponse.json({ error: 'The SiteBridge service is temporarily unavailable.' }, { status: 503 });
  }
}
