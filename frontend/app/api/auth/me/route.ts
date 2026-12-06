import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sessionCookie, verifyToken } from '../../../../lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const jar = await cookies();
    const token = jar.get(sessionCookie)?.value;
    const user = token ? await verifyToken(token) : null;
    return NextResponse.json(
      { user: user ? { name: user.name, email: user.email, role: user.role } : null },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json({ user: null }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
