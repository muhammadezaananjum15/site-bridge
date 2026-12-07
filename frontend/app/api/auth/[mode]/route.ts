import { NextRequest, NextResponse } from 'next/server';
import { loginSchema, signupSchema } from '../../../../lib/validation';
import type { LoginInput, SignupInput } from '../../../../lib/validation';
import { LocalAuthError, sessionCookie, signInWithDatabase, signUpWithDatabase } from '../../../../lib/auth-server';
import { dashboardFor, sameOrigin, publicMessage } from '../../../../lib/security.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const backendAuthService = {
  signIn: signInWithDatabase,
  signUp: signUpWithDatabase,
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (mode !== 'login' && mode !== 'signup') return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });

  let raw: unknown;
  try { raw = await req.json(); }
  catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }

  const parsed = (mode === 'login' ? loginSchema : signupSchema).safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input.' }, { status: 400 });

  try {
    const result = mode === 'login'
      ? await backendAuthService.signIn(parsed.data as LoginInput)
      : await backendAuthService.signUp(parsed.data as SignupInput);
    const response = NextResponse.json({ redirect: dashboardFor(result.user.role) });
    response.cookies.set(sessionCookie, result.accessToken, {
      httpOnly:true,
      secure:process.env.NODE_ENV==='production',
      sameSite:'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.set('sitebridge_role', result.user.role, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    const status = error instanceof LocalAuthError ? error.status : 503;
    const fallback = 'Account services are temporarily unavailable. Check the database connection and try again.';
    const errorName = error instanceof Error ? error.name : '';
    const errorMessage = error instanceof Error ? error.message : '';
    const isDatabaseConnectionError = errorName.startsWith('Mongo') || errorName.startsWith('Mongoose') || /server selection|timed out|ENOTFOUND|querySrv/i.test(errorMessage);
    const message = error instanceof LocalAuthError
      ? error.message
      : isDatabaseConnectionError
        ? 'The database is not reachable. Verify MONGODB_URI, MongoDB Atlas network access, and database credentials.'
        : publicMessage(error instanceof Error ? error.message : null, fallback);
    return NextResponse.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
  }
}
