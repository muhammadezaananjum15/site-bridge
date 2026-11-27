import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { workspaceActionSchema } from '../../../../lib/validation';
import { sessionCookie, verifyToken } from '../../../../lib/auth-server';
import { getDatabase } from '../../../../lib/mongodb';
import { sameOrigin } from '../../../../lib/security.js';
import { ObjectId } from 'mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const data = workspaceActionSchema.safeParse(raw);
  if (!data.success) {
    return NextResponse.json({ error: data.error.issues[0]?.message ?? 'Invalid entry.' }, { status: 400 });
  }

  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) {
    return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  }

  const user = await verifyToken(token);
  if (!user) {
    return NextResponse.json({ error: 'Your session has expired. Sign in again.' }, { status: 401 });
  }

  const action = data.data.action;
  const allowed = action === 'site-log' || action === 'job-post'
    ? user.role==='contractor' || user.role === 'admin'
    : action === 'attendance'
    ? user.role==='contractor' || user.role==='labor' || user.role === 'admin'
    : action === 'job-apply' || action === 'application'
    ? user.role==='labor' || user.role === 'admin'
    : true;

  if (!allowed) {
    return NextResponse.json({ error: 'Your workspace role cannot perform this action.' }, { status: 403 });
  }

  try {
    const db = await getDatabase();
    const uid = ObjectId.isValid(user.id) ? new ObjectId(user.id) : user.id;
    const now = new Date();

    if (action === 'site-log') {
      const logData = data.data.log;
      const projectName = logData.projectName || 'Active Site';
      let project = await db.collection('projects').findOne({ contractorId: uid, name: projectName });
      if (!project) {
        const newProj = {
          name: projectName,
          description: 'Auto-created from site log',
          city: user.city || 'Main Site',
          status: 'active',
          contractorId: uid,
          contractorType: user.contractorType || 'local',
          workerIds: [],
          createdAt: now,
          updatedAt: now,
        };
        const projRes = await db.collection('projects').insertOne(newProj);
        project = { ...newProj, _id: projRes.insertedId };
      }

      const log = {
        projectId: project._id,
        contractorId: uid,
        date: logData.date,
        period: logData.period,
        summary: logData.summary,
        workersPresent: logData.workersPresent,
        materials: logData.materials ? logData.materials.split(',').map(m => m.trim()).filter(Boolean) : [],
        createdBy: uid,
        createdAt: now,
        updatedAt: now,
      };
      const res = await db.collection('siteLogs').insertOne(log);
      await db.collection('projects').updateOne({ _id: project._id }, { $set: { updatedAt: now, lastLogAt: now } });
      await db.collection('auditLogs').insertOne({ actorId: uid, action: 'site_log.created', targetId: res.insertedId.toString(), createdAt: now });
      return NextResponse.json({ ok: true, id: res.insertedId.toString() });
    }

    if (action === 'job-post') {
      const jobData = data.data.job;
      const job = {
        title: jobData.title,
        trade: jobData.trade,
        location: jobData.location,
        openings: jobData.openings,
        description: jobData.description,
        contractorId: uid,
        contractorName: user.companyName || user.name || 'Contractor',
        status: 'open',
        createdAt: now,
        updatedAt: now,
      };
      const res = await db.collection('jobs').insertOne(job);
      await db.collection('auditLogs').insertOne({ actorId: uid, action: 'job.created', targetId: res.insertedId.toString(), createdAt: now });
      return NextResponse.json({ ok: true, id: res.insertedId.toString() });
    }

    if (action === 'job-apply') {
      const jobId = ObjectId.isValid(data.data.jobId) ? new ObjectId(data.data.jobId) : null;
      if (!jobId) return NextResponse.json({ error: 'Invalid job id.' }, { status: 400 });
      const job = await db.collection('jobs').findOne({ _id: jobId });
      if (!job) return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
      const application = {
        jobId,
        contractorId: job.contractorId,
        laborId: uid,
        note: data.data.note || '',
        status: 'submitted',
        createdAt: now,
        updatedAt: now,
      };
      try {
        const res = await db.collection('applications').insertOne(application as any);
        await db.collection('auditLogs').insertOne({ actorId: uid, action: 'job.applied', targetId: jobId.toString(), createdAt: now } as any);
        return NextResponse.json({ ok: true, id: res.insertedId.toString() });
      } catch (err: any) {
        if (err?.code === 11000) return NextResponse.json({ error: 'You have already applied to this job.' }, { status: 409 });
        throw err;
      }
    }

    if (action === 'attendance') {
      const date = now.toISOString().slice(0, 10);
      const record = {
        workerId: uid,
        contractorId: uid,
        date,
        status: 'present',
        note: data.data.value,
        createdBy: uid,
        createdAt: now,
      };
      await db.collection('attendance').insertOne(record);
      await db.collection('auditLogs').insertOne({ actorId: uid, action: 'attendance.recorded', details: { note: data.data.value }, createdAt: now });
      return NextResponse.json({ ok: true });
    }

    if (action === 'note' || action === 'application') {
      await db.collection('auditLogs').insertOne({ actorId: uid, action: `workspace.${action}`, details: { value: data.data.value }, createdAt: now });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error('Workspace action DB error:', error);
    return NextResponse.json({ error: 'The update could not be saved to the database. Try again.' }, { status: 500 });
  }
}
