import { NextResponse } from 'next/server';
import { getDatabase } from '../../../../lib/mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await getDatabase();
    await db.command({ ping: 1 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Database connection is unavailable.' },
      { status: 503 },
    );
  }
}
