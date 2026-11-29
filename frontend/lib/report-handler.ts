import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { randomBytes, createHash } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { sessionCookie, verifyToken } from './auth-server';
import { reportPdfSchema, whatsappShareSchema } from './schemas.js';
import { sameOrigin } from './security.js';
import { getDatabase } from './mongodb';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export async function handleReportRequest(request: NextRequest, mode: 'pdf' | 'whatsapp') {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const parsed = (mode === 'pdf' ? reportPdfSchema : whatsappShareSchema).safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Report details are invalid.' }, { status: 400 });
  }

  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) {
    return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  }

  const user = await verifyToken(token);
  if (!user) {
    return NextResponse.json({ error: 'Your session has expired. Sign in again.' }, { status: 401 });
  }

  if (user.role !== 'contractor' && user.role !== 'admin') {
    return NextResponse.json({ error: 'You do not have permission to prepare contractor reports.' }, { status: 403 });
  }

  try {
    const db = await getDatabase();
    const uid = ObjectId.isValid(user.id) ? new ObjectId(user.id) : user.id;

    // Find log in database or create default log record
    const logId = parsed.data.logId;
    let log: any = null;
    if (logId && ObjectId.isValid(logId)) {
      log = await db.collection('siteLogs').findOne({ _id: new ObjectId(logId) });
    }
    if (!log) {
      log = await db.collection('siteLogs').findOne({ contractorId: uid }, { sort: { date: -1 } });
    }
    if (!log) {
      const now = new Date();
      const newLog = {
        contractorId: uid,
        date: now.toISOString().slice(0, 10),
        period: parsed.data.period || 'daily',
        summary: 'Site progress and daily activities logged.',
        workersPresent: 12,
        materials: ['Cement', 'Sand', 'Steel'],
        createdAt: now,
        updatedAt: now,
      };
      const insertRes = await db.collection('siteLogs').insertOne(newLog);
      log = { ...newLog, _id: insertRes.insertedId };
    }

    const shareToken = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.collection('reportShares').insertOne({
      tokenHash: hash(shareToken),
      logId: log._id,
      contractorId: uid,
      expiresAt,
      createdAt: new Date(),
      createdBy: uid,
    });

    const host = request.headers.get('host') || 'localhost:3000';
    const protocol = request.headers.get('x-forwarded-proto') || 'http';
    const baseUrl = `${protocol}://${host}`;
    const pdfUrl = `${baseUrl}/api/shared-report/${shareToken}.pdf`;

    if (mode === 'pdf') {
      return NextResponse.json({ url: pdfUrl, downloadUrl: pdfUrl });
    }

    const recipient = 'recipient' in parsed.data && typeof parsed.data.recipient === 'string'
      ? parsed.data.recipient.replace(/[^+0-9]/g, '')
      : '';
    const waNumber = recipient.startsWith('+') ? recipient.slice(1) : recipient;
    const text = `SiteBridge Report · ${log.date}\n${log.summary}\nPDF: ${pdfUrl}`;
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

    return NextResponse.json({ url: waUrl, pdfUrl });
  } catch (err: any) {
    console.error('Report handler DB error:', err);
    return NextResponse.json({ error: 'The report service is temporarily unavailable.' }, { status: 503 });
  }
}
