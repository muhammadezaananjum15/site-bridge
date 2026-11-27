import { NextRequest, NextResponse } from 'next/server';
import { assistantSchema } from '../../../lib/schemas.js';
import { sameOrigin } from '../../../lib/security.js';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  let input: unknown;
  try { input = await request.json(); }
  catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }
  const parsed = assistantSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Enter a valid question.' }, { status: 400 });
  const base = process.env.ASSISTANT_BACKEND_URL;
  if (!base) return NextResponse.json({ error: 'The SiteBridge assistant is not connected yet. Please use the contact link for help.' }, { status: 503 });
  try {
    const response = await fetch(new URL('chat', base.endsWith('/') ? base : `${base}/`), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: parsed.data.message }),
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return NextResponse.json({ error: 'The assistant could not answer right now. Please try again shortly.' }, { status: response.status === 429 ? 429 : 502 });
    const body: unknown = await response.json();
    const answer = body && typeof body === 'object' && 'answer' in body && typeof body.answer === 'string'
      ? body.answer.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 5000) : '';
    if (!answer) return NextResponse.json({ error: 'The assistant returned an invalid response. Please try again.' }, { status: 502 });
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({ error: 'The assistant is temporarily unavailable. Please try again shortly.' }, { status: 503 });
  }
}
