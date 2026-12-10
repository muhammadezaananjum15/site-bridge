import { Router } from 'express';
import PDFDocument from 'pdfkit';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { getDb } from './db.mjs';
import { createAccount, decryptPayload, encryptPayload, login, revokeSession, sessionUser, SESSION_COOKIE, toObjectId, userId } from './auth.mjs';
import contactRoutes from '../routes/contactRoutes.js';
import { runAiTask } from './ai.mjs';
import { isSmtpConfigured, sendOtpEmail, sendPasswordResetEmail } from './mailer.mjs';
import { emitRealtime, streamRealtime } from './realtime.mjs';

const router = Router();
router.use('/contact', contactRoutes);
const authAttempts = new Map();
const assistantAttempts = new Map();
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_ATTEMPT_LIMIT = 12;
const hash = value => createHash('sha256').update(value).digest('hex');
const string = (value, max = 180) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const idParam = value => toObjectId(value);
const isoDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
const safeUser = user => ({ id: user._id.toString(), name: user.name, email: user.email, role: user.role, contractorType: user.contractorType, laborType: user.laborType || (user.role === 'labor' ? 'local' : undefined), companyName: user.companyName, companyId: user.companyId?.toString?.() || null, trade: user.trade, city: user.city, verificationStatus: user.verificationStatus, accountStatus: user.accountStatus, createdAt: user.createdAt });

function requireOrigin(req, res, next) {
  const origin = req.get('origin');
  const host = req.get('host');
  try {
    if (!origin) return res.status(403).json({ error: 'Request origin could not be verified.' });
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(host || '').toLowerCase();
    const isSameHost = originHost === requestHost;
    const originUrl = new URL(origin);
    const allowed = [
      process.env.FRONTEND_URL ? new URL(process.env.FRONTEND_URL).origin.toLowerCase() : null,
      process.env.APP_BASE_URL ? new URL(process.env.APP_BASE_URL).origin.toLowerCase() : null,
      process.env.ALLOWED_ORIGIN ? new URL(process.env.ALLOWED_ORIGIN).origin.toLowerCase() : null,
    ].filter(Boolean);
    if (isSameHost || allowed.includes(originUrl.origin.toLowerCase())) {
      return next();
    }
    return res.status(403).json({ error: 'Request origin could not be verified.' });
  } catch { return res.status(403).json({ error: 'Request origin could not be verified.' }); }
}

function limitAuthAttempts(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const current = authAttempts.get(key);

  if (!current || current.resetAt <= now) {
    if (authAttempts.size >= 10_000) {
      for (const [address, attempt] of authAttempts) {
        if (attempt.resetAt <= now) authAttempts.delete(address);
      }
      if (authAttempts.size >= 10_000) return res.status(429).json({ error: 'Too many requests. Try again shortly.' });
    }
    authAttempts.set(key, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return next();
  }

  if (current.count >= AUTH_ATTEMPT_LIMIT) {
    res.set('Retry-After', String(Math.ceil((current.resetAt - now) / 1000)));
    return res.status(429).json({ error: 'Too many sign-in attempts. Wait a few minutes and try again.' });
  }

  current.count += 1;
  next();
}

function limitAssistantAttempts(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || 'unknown'; const now = Date.now();
  let current = assistantAttempts.get(key);
  if (!current || current.resetAt <= now) { current = { count: 0, resetAt: now + 5 * 60 * 1000 }; assistantAttempts.set(key, current); }
  if (assistantAttempts.size > 5000) for (const [address, value] of assistantAttempts) if (value.resetAt <= now) assistantAttempts.delete(address);
  if (current.count >= 20) { res.set('Retry-After', String(Math.ceil((current.resetAt - now) / 1000))); return res.status(429).json({ error: 'Too many assistant requests. Try again in a few minutes.' }); }
  current.count += 1; next();
}

async function authenticate(req, res, next) {
  try {
    const user = await sessionUser(req.cookies?.[SESSION_COOKIE]);
    if (!user) return res.status(401).json({ error: 'Sign in to continue.' });
    req.user = user;
    next();
  } catch (error) { next(error); }
}

function roles(...allowed) {
  return (req, res, next) => {
    if (!allowed.includes(req.user?.role)) return res.status(403).json({ error: 'Your account cannot perform this action.' });
    next();
  };
}

function localContractorOnly(req, res, next) {
  if (req.user?.role === 'contractor' && req.user.contractorType !== 'local') return res.status(403).json({ error: 'This feature is available to local contractor workspaces.' });
  next();
}

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function setSessionCookie(res, token, expiresAt, role) {
  const isProd = process.env.NODE_ENV === 'production';
  const isCrossSite = Boolean(process.env.VERCEL || process.env.CROSS_SITE);
  const sameSite = isCrossSite ? 'none' : 'lax';
  const secure = isCrossSite ? true : isProd;
  res.cookie(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite, path: '/', expires: expiresAt });
  if (role) {
    res.cookie('sitebridge_role', role, { httpOnly: false, secure, sameSite, path: '/', expires: expiresAt });
  }
}

function supportFallback(message) {
  const text = message.toLowerCase();
  if (/price|pricing|cost|plan|subscription/.test(text)) return 'SiteBridge pricing and plan details are on the Pricing page. For a quote based on your team size and workflow, use the contact form and our team can help.';
  if (/attendance|qr|check.?in|worker/.test(text)) return 'SiteBridge attendance connects assigned workers to project shifts. Sign in as a company administrator to manage crew, shift rules, and QR check-in from the Crew & attendance workspace.';
  if (/project|log|report|material|expense/.test(text)) return 'SiteBridge keeps projects, site logs, workforce, materials, and expenses together. Sign in to open your workspace, or visit Features to see the available tools.';
  if (/sign.?up|register|account|login|sign.?in/.test(text)) return 'You can create a contractor or worker account from Sign up. If you already have an account, use Log in. For account-specific assistance, use the contact form.';
  return 'I can help with SiteBridge features, pricing, projects, attendance, and account setup. For a specific account issue, please use the contact form. Please do not share passwords, identity numbers, or API keys here.';
}

router.post('/assistant', requireOrigin, limitAssistantAttempts, asyncRoute(async (req, res) => {
  const message = string(req.body?.message, 1200);
  if (message.length < 2) return res.status(400).json({ error: 'Enter a question for the assistant.' });
  try {
    const result = await runAiTask({ task: 'site-support', prompt: message, context: {}, image: null });
    if (result.output) {
      try {
        const db = await getDb();
        await db.collection('aiUsage').insertOne({ tenantId: 'public-site-support', userId: null, projectId: null, provider: result.provider, model: result.model, task: 'site-support', inputTokens: result.usage.inputTokens, outputTokens: result.usage.outputTokens, requestHash: hash(req.ip || req.socket.remoteAddress || 'unknown'), createdAt: new Date() });
      } catch { /* Public support remains available if usage telemetry is temporarily unavailable. */ }
      return res.json({ answer: result.output.slice(0, 3000), provider: result.provider, fallback: false });
    }
  } catch (error) {
    if (error?.status === 429) return res.status(429).json({ error: 'The assistant is busy. Please try again shortly.' });
  }
  return res.json({ answer: supportFallback(message), provider: 'sitebridge-support-fallback', fallback: true });
}));

function tenantIdForProject(project) { return String(project.contractorId); }

router.post('/ai/assist', requireOrigin, authenticate, asyncRoute(async (req, res) => {
  const body = req.body || {};
  const task = ['operational-analysis', 'multimodal-review', 'workflow-draft'].includes(body.task) ? body.task : null;
  const prompt = string(body.prompt, 2400);
  if (!task || prompt.length < 3) return res.status(400).json({ error: 'Choose a supported task and enter a question.' });
  if (req.user.role === 'labor' && task !== 'multimodal-review') return res.status(403).json({ error: 'This AI task is not available to worker accounts.' });
  let context = {};
  let project = null;
  const db = await getDb();
  if (body.projectId) {
    project = await projectForUser(db, string(body.projectId, 30), req.user);
    context = { project: { name: project.name, city: project.city, status: project.status }, logs: await db.collection('siteLogs').find({ projectId: project._id }).sort({ date: -1 }).limit(14).project({ date: 1, summary: 1, workersPresent: 1, materials: 1, conditions: 1, safetyNotes: 1 }).toArray(), attendance: await db.collection('attendance').find({ projectId: project._id }).sort({ date: -1 }).limit(60).project({ date: 1, status: 1, hours: 1 }).toArray(), expenses: req.user.role === 'labor' ? [] : await db.collection('expenses').find({ projectId: project._id }).sort({ date: -1 }).limit(60).project({ date: 1, category: 1, amount: 1, description: 1 }).toArray() };
  } else return res.status(400).json({ error: 'Select an authorized project for this task.' });
  let image = null;
  if (task === 'multimodal-review' && !body.image) return res.status(400).json({ error: 'Attach a site photo or receipt image for Gemini review.' });
  if (task === 'multimodal-review' && body.image) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(body.image.mimeType) || typeof body.image.data !== 'string' || body.image.data.length > 5_000_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.image.data)) return res.status(400).json({ error: 'Provide a supported image under 3.5 MB.' });
    image = { mimeType: body.image.mimeType, data: body.image.data };
  }
  const tenantId = project ? tenantIdForProject(project) : `user:${req.user.id}`;
  const limit = Math.max(1, Number(process.env.AI_MONTHLY_REQUEST_LIMIT) || 100);
  const month = new Date(); month.setUTCDate(1); month.setUTCHours(0, 0, 0, 0);
  const used = await db.collection('aiUsage').countDocuments({ tenantId, createdAt: { $gte: month } });
  if (used >= limit) return res.status(429).json({ error: 'This workspace has reached its monthly AI request limit.' });
  const result = await runAiTask({ task, prompt, context, image });
  if (!result.output) return res.status(502).json({ error: 'The AI provider returned no usable response.' });
  const now = new Date();
  await db.collection('aiUsage').insertOne({ tenantId, userId: idParam(req.user.id), projectId: project?._id || null, provider: result.provider, model: result.model, task, inputTokens: result.usage.inputTokens, outputTokens: result.usage.outputTokens, createdAt: now });
  await audit(db, req.user, 'ai.task.completed', 'project', project?._id || 'none', { provider: result.provider, task });
  res.json({ answer: result.output.slice(0, 7000), provider: result.provider, task, remainingRequests: Math.max(0, limit - used - 1) });
}));

router.post('/attendance/worker-token', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb();
  const project = await projectForUser(db, string(req.body?.projectId, 30), req.user, { write: true });
  const workerId = idParam(string(req.body?.workerId, 30));
  if (!(project.workerIds || []).some(id => id.toString() === workerId.toString())) return res.status(404).json({ error: 'Assign this worker to the project first.' });
  const worker = await db.collection('users').findOne({ _id: workerId, role: 'labor', accountStatus: 'active' }, { projection: { _id: 1, name: 1, trade: 1 } });
  if (!worker) return res.status(404).json({ error: 'Active worker not found.' });
  const token = randomBytes(32).toString('base64url'); const now = new Date();
  await db.collection('workerAttendanceTokens').updateMany({ workerId, projectId: project._id, revokedAt: null }, { $set: { revokedAt: now } });
  await db.collection('workerAttendanceTokens').insertOne({ tokenHash: hash(token), contractorId: project.contractorId, projectId: project._id, workerId, createdAt: now, revokedAt: null, createdBy: idParam(req.user.id) });
  await audit(db, req.user, 'attendance.token.generated', 'project', project._id, { workerId: workerId.toString() });
  res.status(201).json({ token, worker: { id: worker._id.toString(), name: worker.name, trade: worker.trade || '' }, project: { id: project._id.toString(), name: project.name } });
}));

router.get('/attendance/options', authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb();
  const filter = req.user.role === 'admin' ? {} : { contractorId: idParam(req.user.id) };
  const projects = await db.collection('projects').find(filter).sort({ updatedAt: -1 }).limit(100).toArray();
  const workerIds = [...new Map(projects.flatMap(project => (project.workerIds || []).map(id => [id.toString(), id]))).values()];
  const workers = workerIds.length ? await db.collection('users').find({ _id: { $in: workerIds }, role: 'labor', accountStatus: 'active' }, { projection: { name: 1, trade: 1 } }).sort({ name: 1 }).toArray() : [];
  const workerMap = new Map(workers.map(worker => [worker._id.toString(), { id: worker._id.toString(), name: worker.name, trade: worker.trade || '' }]));
  res.json({ projects: projects.map(project => ({ id: project._id.toString(), name: project.name, attendanceSettings: project.attendanceSettings || null, workers: (project.workerIds || []).map(id => workerMap.get(id.toString())).filter(Boolean) })) });
}));

router.patch('/projects/:projectId/attendance-settings', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true });
  const body = req.body || {}; const startTime = string(body.startTime, 5); const endTime = string(body.endTime, 5); const timeZone = string(body.timeZone, 64) || 'Asia/Karachi';
  const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  if (!validTime(startTime) || !validTime(endTime) || !Number.isInteger(Number(body.graceMinutes)) || Number(body.graceMinutes) < 0 || Number(body.graceMinutes) > 180) return res.status(400).json({ error: 'Enter a valid shift range and grace period from 0 to 180 minutes.' });
  try { new Intl.DateTimeFormat('en', { timeZone }).format(new Date()); } catch { return res.status(400).json({ error: 'Enter a valid IANA time zone.' }); }
  const attendanceSettings = { startTime, endTime, graceMinutes: Number(body.graceMinutes), timeZone, checkInWindow: body.checkInWindow === true, updatedAt: new Date(), updatedBy: idParam(req.user.id) };
  await db.collection('projects').updateOne({ _id: project._id, contractorId: project.contractorId }, { $set: { attendanceSettings, updatedAt: new Date() } });
  await audit(db, req.user, 'attendance.settings.updated', 'project', project._id, { startTime, endTime, timeZone });
  res.json({ attendanceSettings });
}));

router.get('/projects/:projectId/attendance-settings', authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user);
  res.json({ attendanceSettings: project.attendanceSettings || { startTime: '08:00', endTime: '17:00', graceMinutes: 10, timeZone: 'Asia/Karachi', checkInWindow: false } });
}));

router.post('/attendance/scan', requireOrigin, authenticate, asyncRoute(async (req, res) => {
  const token = string(req.body?.token, 100);
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(token)) return res.status(400).json({ error: 'Invalid attendance code.' });
  const db = await getDb(); const tokenRecord = await db.collection('workerAttendanceTokens').findOne({ tokenHash: hash(token), revokedAt: null });
  if (!tokenRecord) return res.status(404).json({ error: 'Attendance code is invalid or revoked.' });
  if (req.user.role === 'contractor' && req.user.id !== tokenRecord.contractorId.toString()) return res.status(403).json({ error: 'This worker belongs to another company.' });
  if (req.user.role === 'labor' && req.user.id !== tokenRecord.workerId.toString()) return res.status(403).json({ error: 'Workers can only record their own attendance.' });
  if (!['contractor', 'admin', 'labor'].includes(req.user.role)) return res.status(403).json({ error: 'Your account cannot scan attendance.' });
  const project = await db.collection('projects').findOne({ _id: tokenRecord.projectId, contractorId: tokenRecord.contractorId });
  const worker = await db.collection('users').findOne({ _id: tokenRecord.workerId, role: 'labor', accountStatus: 'active' }, { projection: { name: 1, trade: 1 } });
  if (!project || !worker || !(project.workerIds || []).some(id => id.toString() === tokenRecord.workerId.toString())) return res.status(409).json({ error: 'Worker assignment is no longer active.' });
  const now = new Date(); const settings = project.attendanceSettings || { startTime: '08:00', endTime: '17:00', graceMinutes: 10, timeZone: 'Asia/Karachi', checkInWindow: false };
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: settings.timeZone || 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const local = Object.fromEntries(parts.map(part => [part.type, part.value])); const date = `${local.year}-${local.month}-${local.day}`; const localMinutes = Number(local.hour) * 60 + Number(local.minute);
  const existing = await db.collection('attendance').findOne({ projectId: project._id, workerId: tokenRecord.workerId, date });
  if (existing?.voidedAt) return res.status(409).json({ error: 'This attendance record was voided. Ask an administrator to review it.' });
  const [startHour, startMinute] = String(settings.startTime || '08:00').split(':').map(Number); const [endHour, endMinute] = String(settings.endTime || '17:00').split(':').map(Number);
  const shiftStart = startHour * 60 + startMinute; let shiftEnd = endHour * 60 + endMinute; if (shiftEnd <= shiftStart) shiftEnd += 24 * 60;
  if (settings.checkInWindow && !existing?.checkInAt && (localMinutes < shiftStart - Number(settings.graceMinutes || 0) || localMinutes > shiftEnd)) return res.status(409).json({ error: 'This scan is outside the configured check-in window.' });
  if (existing?.checkInAt && existing?.checkOutAt) return res.status(409).json({ error: 'This worker has already completed attendance today.' });
  if (existing?.checkInAt) {
    const checkOutAt = now;
    const totalHours = Math.max(0, Math.min(24, Math.round(((now.getTime() - new Date(existing.checkInAt).getTime()) / 3600000) * 100) / 100));
    const earlyDeparture = localMinutes < (shiftEnd % (24 * 60));
    const scheduledHours = Math.max(0, (shiftEnd - shiftStart) / 60);
    const changed = await db.collection('attendance').updateOne({ _id: existing._id, checkOutAt: { $exists: false } }, { $set: { checkOutAt, hours: totalHours, status: totalHours > scheduledHours ? 'overtime' : existing.status || 'present', earlyDeparture, updatedAt: now, scanMethod: ['camera', 'hardware'].includes(req.body?.method) ? req.body.method : 'hardware' } });
    if (!changed.modifiedCount) return res.status(409).json({ error: 'This worker has already checked out today.' });
    const record = await db.collection('attendance').findOne({ _id: existing._id });
    await audit(db, req.user, 'attendance.checked_out', 'attendance', existing._id, { workerId: tokenRecord.workerId.toString() });
    return res.json({ state: 'checked-out', attendance: { checkInAt: record.checkInAt, checkOutAt: record.checkOutAt }, worker: { id: worker._id.toString(), name: worker.name, trade: worker.trade || '' }, project: { id: project._id.toString(), name: project.name } });
  }
  const scanMethod = ['camera', 'hardware'].includes(req.body?.method) ? req.body.method : 'hardware';
  const record = { projectId: project._id, contractorId: tokenRecord.contractorId, workerId: tokenRecord.workerId, date, status: 'present', hours: 0, late: localMinutes > shiftStart + Number(settings.graceMinutes || 0), checkInAt: now, createdBy: idParam(req.user.id), scanMethod, createdAt: now, updatedAt: now };
  if (existing) {
    const changed = await db.collection('attendance').updateOne({ _id: existing._id, checkInAt: { $exists: false } }, { $set: { checkInAt: now, status: 'present', hours: 0, late: record.late, scanMethod, updatedAt: now } });
    if (!changed.modifiedCount) return res.status(409).json({ error: 'Attendance was already recorded for this worker today.' });
  } else {
    try { await db.collection('attendance').insertOne(record); }
    catch (error) { if (error?.code === 11000) return res.status(409).json({ error: 'Attendance was already recorded for this worker today.' }); throw error; }
  }
  await audit(db, req.user, 'attendance.checked_in', 'project', project._id, { workerId: tokenRecord.workerId.toString(), method: record.scanMethod });
  res.status(201).json({ state: 'checked-in', attendance: { checkInAt: now, checkOutAt: null }, worker: { id: worker._id.toString(), name: worker.name, trade: worker.trade || '' }, project: { id: project._id.toString(), name: project.name } });
}));

function audit(db, actor, action, targetType, targetId, details = {}) {
  return db.collection('auditLogs').insertOne({ actorId: actor.id ? userId(actor) : null, actorRole: actor.role, action, targetType, targetId: String(targetId), details, createdAt: new Date() });
}

async function projectForUser(db, projectId, user, { write = false } = {}) {
  const project = await db.collection('projects').findOne({ _id: idParam(projectId) });
  if (!project) { const error = new Error('Project not found.'); error.status = 404; throw error; }
  const isOwner = project.contractorId.toString() === user.id;
  const isAdmin = user.role === 'admin';
  const isAssigned = user.role === 'labor' && (project.workerIds || []).some(id => id.toString() === user.id);
  if (!isOwner && !isAdmin && !isAssigned) { const error = new Error('You do not have access to this project.'); error.status = 403; throw error; }
  if (write && !isOwner && !isAdmin) { const error = new Error('Only the project contractor can make this change.'); error.status = 403; throw error; }
  return project;
}

async function reportData(db, logId, user, share) {
  const log = await db.collection('siteLogs').findOne({ _id: idParam(logId) });
  if (!log) { const error = new Error('Report not found.'); error.status = 404; throw error; }
  const project = await db.collection('projects').findOne({ _id: log.projectId });
  if (!project || (user.role !== 'admin' && project.contractorId.toString() !== user.id)) { const error = new Error('You do not have access to this report.'); error.status = 403; throw error; }
  const labor = await db.collection('users').find({ _id: { $in: (project.workerIds || []).slice(0, 100) } }, { projection: { name: 1, trade: 1 } }).toArray();
  return { log, project, labor, share };
}

function sendPdf(res, data) {
  res.status(200).set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="sitebridge-${data.log.date}.pdf"`, 'Cache-Control': 'private, no-store' });
  const pdf = new PDFDocument({ size: 'A4', margin: 52, info: { Title: `${data.project.name} site log`, Author: 'SiteBridge' } });
  pdf.pipe(res);
  pdf.fillColor('#171717').fontSize(22).text('SiteBridge', { continued: true }).fillColor('#e0a02e').text('  /  SITE REPORT');
  pdf.moveDown(1.3).fillColor('#171717').fontSize(18).text(data.project.name);
  pdf.fontSize(10).fillColor('#777').text(`${data.project.city || data.project.address || ''}   ·   ${data.log.date}   ·   ${data.log.period.toUpperCase()} LOG`);
  pdf.moveDown().strokeColor('#e0a02e').lineWidth(2).moveTo(52, pdf.y).lineTo(543, pdf.y).stroke();
  pdf.moveDown().fillColor('#171717').fontSize(12).text('WORK SUMMARY', { characterSpacing: 1 });
  pdf.moveDown(.5).fontSize(11).text(data.log.summary, { lineGap: 4 });
  pdf.moveDown().fontSize(12).text('SITE DETAILS', { characterSpacing: 1 });
  pdf.moveDown(.6).fontSize(10).text(`Workers present: ${data.log.workersPresent ?? 0}`);
  pdf.moveDown(.3).text(`Weather / conditions: ${data.log.conditions || 'Not recorded'}`);
  pdf.moveDown(.3).text(`Materials: ${(data.log.materials || []).join(', ') || 'None recorded'}`);
  pdf.moveDown(.3).text(`Safety / delays: ${data.log.safetyNotes || 'None recorded'}`);
  if (data.labor.length) { pdf.moveDown().fontSize(12).text('ASSIGNED CREW', { characterSpacing: 1 }); pdf.moveDown(.5).fontSize(10).text(data.labor.map(person => `${person.name}${person.trade ? ` · ${person.trade}` : ''}`).join('\n')); }
  pdf.moveDown(2).fontSize(8).fillColor('#999').text(`Generated ${new Date().toISOString().slice(0, 10)} · SiteBridge construction workspace`);
  pdf.end();
}

router.post('/workspace/action', requireOrigin, authenticate, asyncRoute(async (req, res) => {
  const db = await getDb();
  const body = req.body || {};
  const action = body.action;
  const uid = idParam(req.user.id);

  if (action === 'site-log') {
    if (req.user.role !== 'contractor' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only contractors can submit site logs.' });
    }
    const logData = body.log || {};
    const projectName = string(logData.projectName, 120) || 'Active Site';
    let project = await db.collection('projects').findOne({ contractorId: uid, name: projectName });
    if (!project) {
      const now = new Date();
      project = {
        name: projectName,
        description: 'Auto-created from site log',
        city: req.user.city || 'Main Site',
        status: 'active',
        contractorId: uid,
        contractorType: req.user.contractorType || 'local',
        workerIds: [],
        createdAt: now,
        updatedAt: now
      };
      const projRes = await db.collection('projects').insertOne(project);
      project._id = projRes.insertedId;
    }
    const now = new Date();
    const log = {
      projectId: project._id,
      contractorId: uid,
      date: isoDate(logData.date) ? logData.date : now.toISOString().slice(0, 10),
      period: ['daily', 'weekly', 'monthly', 'yearly'].includes(logData.period) ? logData.period : 'daily',
      summary: string(logData.summary, 2000) || 'Daily work record',
      workersPresent: Math.max(0, Math.min(1000, Number(logData.workersPresent) || 0)),
      materials: typeof logData.materials === 'string' ? logData.materials.split(',').map(m => m.trim()).filter(Boolean).slice(0, 30) : (Array.isArray(logData.materials) ? logData.materials : []),
      createdBy: uid,
      createdAt: now,
      updatedAt: now
    };
    const logRes = await db.collection('siteLogs').insertOne(log);
    log._id = logRes.insertedId;
    await db.collection('projects').updateOne({ _id: project._id }, { $set: { updatedAt: now, lastLogAt: now } });
    await audit(db, req.user, 'site_log.created', 'siteLog', log._id);
    return res.status(201).json({ ok: true, log });
  }

  if (action === 'job-post') {
    if (req.user.role !== 'contractor' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only contractors can post jobs.' });
    }
    const jobData = body.job || {};
    const title = string(jobData.title, 120);
    const trade = string(jobData.trade, 100);
    const location = string(jobData.location, 120);
    const openings = Number(jobData.openings) || 1;
    const description = string(jobData.description, 1500) || `${title} needed at ${location}`;
    const now = new Date();
    const job = {
      title,
      trade,
      location,
      openings,
      description,
      contractorId: uid,
      contractorName: req.user.companyName || req.user.name || 'Contractor',
      status: 'open',
      createdAt: now,
      updatedAt: now
    };
    const jobRes = await db.collection('jobs').insertOne(job);
    job._id = jobRes.insertedId;
    await audit(db, req.user, 'job.created', 'job', job._id);
    return res.status(201).json({ ok: true, job });
  }

  if (action === 'job-apply') {
    if (req.user.role !== 'labor' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only labor accounts can apply for jobs.' });
    }
    const jobId = idParam(body.jobId);
    const job = await db.collection('jobs').findOne({ _id: jobId });
    if (!job) return res.status(404).json({ error: 'Job not found.' });
    const now = new Date();
    const application = {
      jobId,
      contractorId: job.contractorId,
      laborId: uid,
      note: string(body.note, 500),
      status: 'submitted',
      createdAt: now,
      updatedAt: now
    };
    try {
      const appRes = await db.collection('applications').insertOne(application);
      application._id = appRes.insertedId;
    } catch (err) {
      if (err?.code === 11000) return res.status(409).json({ error: 'You have already applied to this job.' });
      throw err;
    }
    await audit(db, req.user, 'job.applied', 'job', jobId);
    return res.status(201).json({ ok: true, application });
  }

  if (action === 'attendance') {
    const value = string(body.value, 250);
    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const record = {
      workerId: uid,
      contractorId: uid,
      date,
      status: 'present',
      note: value,
      createdBy: uid,
      createdAt: now
    };
    await db.collection('attendance').insertOne(record);
    await audit(db, req.user, 'attendance.recorded', 'user', uid, { note: value, date });
    return res.status(201).json({ ok: true, attendance: record });
  }

  if (action === 'note' || action === 'application') {
    const value = string(body.value, 500);
    await audit(db, req.user, `workspace.${action}`, 'user', uid, { value });
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'Unknown workspace action.' });
}));

router.post('/reports/pdf', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb();
  const logId = req.body?.logId;
  let log = null;
  if (logId && logId.length === 24) {
    try { log = await db.collection('siteLogs').findOne({ _id: idParam(logId) }); } catch {}
  }
  if (!log) {
    log = await db.collection('siteLogs').findOne({ contractorId: idParam(req.user.id) }, { sort: { date: -1 } });
  }
  if (!log) {
    const now = new Date();
    const newLog = {
      contractorId: idParam(req.user.id),
      date: now.toISOString().slice(0, 10),
      period: 'daily',
      summary: 'Site progress and daily activities logged.',
      workersPresent: 12,
      materials: ['Cement', 'Sand', 'Steel'],
      createdAt: now,
      updatedAt: now
    };
    const result = await db.collection('siteLogs').insertOne(newLog);
    log = { ...newLog, _id: result.insertedId };
  }
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.collection('reportShares').insertOne({
    tokenHash: hash(token),
    logId: log._id,
    contractorId: idParam(req.user.id),
    expiresAt,
    createdAt: new Date(),
    createdBy: idParam(req.user.id)
  });
  const base = (process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const downloadUrl = `${base}/api/shared-report/${token}.pdf`;
  res.json({ ok: true, downloadUrl, token });
}));

router.post('/reports/whatsapp', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb();
  const logId = req.body?.logId;
  let log = null;
  if (logId && logId.length === 24) {
    try { log = await db.collection('siteLogs').findOne({ _id: idParam(logId) }); } catch {}
  }
  if (!log) {
    log = await db.collection('siteLogs').findOne({ contractorId: idParam(req.user.id) }, { sort: { date: -1 } });
  }
  if (!log) {
    const now = new Date();
    const newLog = {
      contractorId: idParam(req.user.id),
      date: now.toISOString().slice(0, 10),
      period: 'daily',
      summary: 'Site progress and daily activities logged.',
      workersPresent: 12,
      materials: ['Cement', 'Sand', 'Steel'],
      createdAt: now,
      updatedAt: now
    };
    const result = await db.collection('siteLogs').insertOne(newLog);
    log = { ...newLog, _id: result.insertedId };
  }
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.collection('reportShares').insertOne({
    tokenHash: hash(token),
    logId: log._id,
    contractorId: idParam(req.user.id),
    expiresAt,
    createdAt: new Date(),
    createdBy: idParam(req.user.id)
  });
  const base = (process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const pdfUrl = `${base}/api/shared-report/${token}.pdf`;
  const text = `SiteBridge Report · ${log.date}\n${log.summary}\nPDF: ${pdfUrl}`;
  const phone = string(req.body?.recipient, 32).replace(/[^+0-9]/g, '');
  const waNumber = phone.startsWith('+') ? phone.slice(1) : phone;
  const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  res.json({ ok: true, url, pdfUrl, expiresAt });
}));

router.get('/health', asyncRoute(async (_req, res) => {
  const db = await getDb();
  await db.command({ ping: 1 });
  res.set('Cache-Control', 'no-store').json({ ok: true });
}));

function safeHashEquals(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return timingSafeEqual(bufA, bufB);
}

router.post('/auth/signup', requireOrigin, limitAuthAttempts, asyncRoute(async (req, res) => {
  const body = req.body || {};
  const role = body.role;
  if (!['contractor', 'labor'].includes(role)) return res.status(400).json({ error: 'Choose contractor or labor.' });
  const password = string(body.password, 128);
  if (!emailPattern.test(string(body.email, 254)) || password.length < 12 || password.length > 128 || Buffer.byteLength(password, 'utf8') > 72 || string(body.name, 80).length < 2) return res.status(400).json({ error: 'Enter a valid name and email, and a password between 12 and 72 UTF-8 bytes.' });
  if (role === 'contractor' && !['local', 'company'].includes(body.contractorType)) return res.status(400).json({ error: 'Choose local contractor or company contractor.' });
  if (role === 'contractor' && body.contractorType === 'company' && string(body.companyName, 120).length < 2) return res.status(400).json({ error: 'Enter the registered company name.' });
  if (role === 'labor' && !['local', 'company'].includes(body.laborType || 'local')) return res.status(400).json({ error: 'Choose local labor or company labor.' });
  if (role === 'labor' && body.laborType === 'company' && string(body.companyName, 120).length < 2) return res.status(400).json({ error: 'Enter the affiliated company name.' });
  const email = string(body.email, 254).toLowerCase();
  const result = await createAccount({ ...body, email, password, name: string(body.name, 80), contractorType: body.contractorType, laborType: body.laborType || 'local', companyName: string(body.companyName, 120), phone: string(body.phone, 30), city: string(body.city, 100), trade: string(body.trade, 100) });

  const db = await getDb();
  const otp = String(randomInt(100000, 1000000));
  const now = new Date();
  await db.collection('emailOtps').updateMany({ email, usedAt: null }, { $set: { usedAt: now } });
  await db.collection('emailOtps').insertOne({
    email,
    userId: idParam(result.user.id),
    otpHash: hash(otp),
    attempts: 0,
    createdAt: now,
    expiresAt: new Date(now.getTime() + 10 * 60 * 1000),
    usedAt: null,
  });
  let otpSent = false;
  if (isSmtpConfigured()) {
    try {
      const mailRes = await sendOtpEmail({ to: email, name: result.user.name, otp, purpose: 'verification' });
      otpSent = mailRes.sent;
    } catch { /* Do not fail signup if SMTP is temporarily unreachable */ }
  }

  setSessionCookie(res, result.token, result.expiresAt, result.user.role);
  const redirect = result.user.role === 'labor' ? '/dashboard/labor' : '/dashboard/contractor';
  res.status(201).json({ user: result.user, redirect, otpSent, smtpConfigured: isSmtpConfigured() });
}));

router.post('/auth/verify-otp', requireOrigin, limitAuthAttempts, asyncRoute(async (req, res) => {
  const email = string(req.body?.email, 254).toLowerCase();
  const otp = string(req.body?.otp, 12).replace(/\s+/g, '');
  if (!emailPattern.test(email) || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'Enter a valid email and 6-digit verification code.' });
  }
  const db = await getDb();
  const now = new Date();
  const record = await db.collection('emailOtps').findOne({ email, usedAt: null, expiresAt: { $gt: now } }, { sort: { createdAt: -1 } });
  if (!record) return res.status(400).json({ error: 'Verification code is invalid or expired.' });
  if (record.attempts >= 5) {
    await db.collection('emailOtps').updateOne({ _id: record._id }, { $set: { usedAt: now } });
    return res.status(429).json({ error: 'Too many invalid attempts. Request a new verification code.' });
  }
  if (!safeHashEquals(hash(otp), record.otpHash)) {
    await db.collection('emailOtps').updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
    return res.status(400).json({ error: 'Verification code is incorrect.' });
  }
  await db.collection('emailOtps').updateOne({ _id: record._id }, { $set: { usedAt: now } });
  await db.collection('users').updateOne({ email }, { $set: { emailVerified: true, emailVerifiedAt: now, updatedAt: now } });
  await audit(db, { id: record.userId?.toString(), role: 'user' }, 'auth.otp_verified', 'user', record.userId || email);
  res.json({ ok: true, emailVerified: true });
}));

router.post('/auth/resend-otp', requireOrigin, limitAuthAttempts, asyncRoute(async (req, res) => {
  const email = string(req.body?.email, 254).toLowerCase();
  if (!emailPattern.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  const db = await getDb();
  const user = await db.collection('users').findOne({ email }, { projection: { _id: 1, name: 1, emailVerified: 1, accountStatus: 1 } });
  if (!user || user.accountStatus === 'suspended') {
    return res.json({ ok: true, message: 'If the account exists, a new verification code has been prepared.' });
  }
  if (user.emailVerified) return res.json({ ok: true, emailVerified: true });
  const latest = await db.collection('emailOtps').findOne({ email }, { sort: { createdAt: -1 } });
  const now = new Date();
  if (latest && now.getTime() - new Date(latest.createdAt).getTime() < 60_000) {
    return res.status(429).json({ error: 'Wait 60 seconds before requesting another verification code.' });
  }
  const otp = String(randomInt(100000, 1000000));
  await db.collection('emailOtps').updateMany({ email, usedAt: null }, { $set: { usedAt: now } });
  await db.collection('emailOtps').insertOne({
    email,
    userId: user._id,
    otpHash: hash(otp),
    attempts: 0,
    createdAt: now,
    expiresAt: new Date(now.getTime() + 10 * 60 * 1000),
    usedAt: null,
  });
  let otpSent = false;
  if (isSmtpConfigured()) {
    const mailRes = await sendOtpEmail({ to: email, name: user.name, otp, purpose: 'verification' });
    otpSent = mailRes.sent;
  }
  res.json({ ok: true, otpSent, smtpConfigured: isSmtpConfigured() });
}));

router.post('/auth/forgot-password', requireOrigin, limitAuthAttempts, asyncRoute(async (req, res) => {
  const email = string(req.body?.email, 254).toLowerCase();
  if (!emailPattern.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  const db = await getDb();
  const user = await db.collection('users').findOne({ email }, { projection: { _id: 1, name: 1, accountStatus: 1 } });
  if (user && user.accountStatus !== 'suspended') {
    const code = String(randomInt(100000, 1000000));
    const now = new Date();
    await db.collection('passwordResets').updateMany({ email, usedAt: null }, { $set: { usedAt: now } });
    await db.collection('passwordResets').insertOne({
      email,
      userId: user._id,
      codeHash: hash(code),
      attempts: 0,
      createdAt: now,
      expiresAt: new Date(now.getTime() + 15 * 60 * 1000),
      usedAt: null,
    });
    if (isSmtpConfigured()) {
      try { await sendPasswordResetEmail({ to: email, name: user.name, code }); } catch {}
    }
    await audit(db, { id: user._id.toString(), role: 'user' }, 'auth.password_reset_requested', 'user', user._id);
  }
  res.json({ ok: true, message: 'If an account exists for that email, password reset instructions have been sent.' });
}));

router.post('/auth/reset-password', requireOrigin, limitAuthAttempts, asyncRoute(async (req, res) => {
  const email = string(req.body?.email, 254).toLowerCase();
  const code = string(req.body?.code, 12).replace(/\s+/g, '');
  const newPassword = string(req.body?.newPassword, 128);
  if (!emailPattern.test(email) || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ error: 'Enter a valid email and 6-digit reset code.' });
  }
  if (newPassword.length < 12 || newPassword.length > 128 || Buffer.byteLength(newPassword, 'utf8') > 72) {
    return res.status(400).json({ error: 'New password must be between 12 and 72 UTF-8 bytes.' });
  }
  const db = await getDb();
  const now = new Date();
  const reset = await db.collection('passwordResets').findOne({ email, usedAt: null, expiresAt: { $gt: now } }, { sort: { createdAt: -1 } });
  if (!reset) return res.status(400).json({ error: 'Reset code is invalid or expired.' });
  if (reset.attempts >= 5) {
    await db.collection('passwordResets').updateOne({ _id: reset._id }, { $set: { usedAt: now } });
    return res.status(429).json({ error: 'Too many invalid reset attempts. Request a new code.' });
  }
  if (!safeHashEquals(hash(code), reset.codeHash)) {
    await db.collection('passwordResets').updateOne({ _id: reset._id }, { $inc: { attempts: 1 } });
    return res.status(400).json({ error: 'Reset code is incorrect.' });
  }
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await db.collection('passwordResets').updateOne({ _id: reset._id }, { $set: { usedAt: now } });
  await db.collection('users').updateOne({ _id: reset.userId }, { $set: { passwordHash, updatedAt: now } });
  await db.collection('sessions').deleteMany({ userId: reset.userId });
  await audit(db, { id: reset.userId.toString(), role: 'user' }, 'auth.password_reset_completed', 'user', reset.userId);
  res.json({ ok: true, message: 'Password updated. Sign in with your new password.' });
}));

router.post('/auth/login', requireOrigin, limitAuthAttempts, asyncRoute(async (req, res) => {
  const email = string(req.body?.email, 254);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!emailPattern.test(email) || !password || password.length > 128) return res.status(400).json({ error: 'Enter your email and password.' });
  const result = await login({ email, password });
  setSessionCookie(res, result.token, result.expiresAt, result.user.role);
  res.json({ user: result.user, redirect: result.user.role === 'admin' ? '/dashboard/admin' : result.user.role === 'labor' ? '/dashboard/labor' : '/dashboard/contractor' });
}));

router.post('/auth/logout', requireOrigin, asyncRoute(async (req, res) => {
  await revokeSession(req.cookies?.[SESSION_COOKIE]);
  const isCrossSite = Boolean(process.env.VERCEL || process.env.CROSS_SITE);
  const sameSite = isCrossSite ? 'none' : 'lax';
  const secure = isCrossSite ? true : process.env.NODE_ENV === 'production';
  res.clearCookie(SESSION_COOKIE, { httpOnly: true, secure, sameSite, path: '/' });
  res.clearCookie('sitebridge_role', { httpOnly: false, secure, sameSite, path: '/' });
  res.json({ ok: true });
}));
router.get('/auth/me', authenticate, (req, res) => res.json({ user: req.user }));
router.patch('/profile', requireOrigin, authenticate, asyncRoute(async (req, res) => {
  const update = { updatedAt: new Date() }; const body = req.body || {};
  for (const field of ['name', 'city', 'phone', 'trade']) if (body[field] !== undefined) update[field] = string(body[field], field === 'name' ? 80 : 120);
  if (update.name !== undefined && update.name.length < 2) return res.status(400).json({ error: 'Enter your name.' });
  if (req.user.role !== 'labor') delete update.trade;
  const db = await getDb(); await db.collection('users').updateOne({ _id: idParam(req.user.id) }, { $set: update });
  const user = await db.collection('users').findOne({ _id: idParam(req.user.id) }, { projection: { passwordHash: 0 } });
  res.json({ user: safeUser(user) });
}));
router.get('/labor', authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const filter = { role: 'labor', accountStatus: 'active', verificationStatus: 'approved' };
  const city = string(req.query.city, 100); const trade = string(req.query.trade, 100);
  if (city) filter.city = { $regex: city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (trade) filter.trade = { $regex: trade.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const db = await getDb(); const workers = await db.collection('users').find(filter, { projection: { passwordHash: 0 } }).sort({ name: 1 }).limit(100).toArray();
  res.json({ workers: workers.map(safeUser) });
}));
router.get('/applications/me', authenticate, roles('labor'), asyncRoute(async (req, res) => {
  const db = await getDb();
  const applications = await db.collection('applications').aggregate([{ $match: { laborId: idParam(req.user.id) } }, { $lookup: { from: 'jobs', localField: 'jobId', foreignField: '_id', as: 'job' } }, { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } }, { $project: { note: 1, status: 1, createdAt: 1, 'job.title': 1, 'job.trade': 1, 'job.location': 1, 'job.contractorName': 1 } }, { $sort: { createdAt: -1 } }]).toArray();
  res.json({ applications });
}));

router.get('/dashboard', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const uid = idParam(req.user.id);
  if (req.user.role === 'contractor') {
    const [projects, jobs, logs, expenses] = await Promise.all([
      db.collection('projects').find({ contractorId: uid }).sort({ createdAt: -1 }).limit(10).toArray(),
      db.collection('jobs').countDocuments({ contractorId: uid, status: 'open' }),
      db.collection('siteLogs').find({ contractorId: uid }).sort({ date: -1 }).limit(8).toArray(),
      db.collection('expenses').find({ contractorId: uid }, { projection: { amount: 1, category: 1, date: 1 } }).toArray(),
    ]);
    const activeProjects = projects.filter(project => project.status === 'active').length;
    const workerIds = [...new Set(projects.flatMap(project => (project.workerIds || []).map(id => id.toString())))].map(idParam);
    const workers = workerIds.length ? await db.collection('users').find({ _id: { $in: workerIds } }, { projection: { name: 1, trade: 1, verificationStatus: 1 } }).toArray() : [];
    const spend = expenses.reduce((total, item) => total + item.amount, 0);
    const monthlySpend = expenses.filter(item => String(item.date).startsWith(new Date().toISOString().slice(0, 7))).reduce((total, item) => total + item.amount, 0);
    return res.json({ summary: { projectCount: projects.length, activeProjects, openJobs: jobs, crewCount: workers.length, logCount: logs.length, ...(req.user.contractorType === 'local' ? { spend, monthlySpend } : {}) }, projects, logs, workers });
  }
  if (req.user.role === 'labor') {
    const [jobs, applications, attendance] = await Promise.all([
      db.collection('jobs').find({ status: 'open' }).sort({ createdAt: -1 }).limit(20).toArray(),
      db.collection('applications').find({ laborId: uid }).sort({ createdAt: -1 }).limit(20).toArray(),
      db.collection('attendance').find({ workerId: uid, voidedAt: { $exists: false } }).sort({ date: -1 }).limit(30).toArray(),
    ]);
    return res.json({ summary: { openJobs: jobs.length, applicationCount: applications.length, attendanceCount: attendance.length }, jobs, applications, attendance });
  }
  const [contractors, laborers, projects, pendingVerifications, recentActivity] = await Promise.all([
    db.collection('users').countDocuments({ role: 'contractor' }), db.collection('users').countDocuments({ role: 'labor' }),
    db.collection('projects').countDocuments({ status: 'active' }), db.collection('users').countDocuments({ role: { $in: ['contractor', 'labor'] }, verificationStatus: 'pending' }),
    db.collection('auditLogs').find().sort({ createdAt: -1 }).limit(12).toArray(),
  ]);
  const monthStart = new Date(); monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0); monthStart.setUTCMonth(monthStart.getUTCMonth() - 5);
  const [accountTrend, projectTrend] = await Promise.all([
    db.collection('users').aggregate([{ $match: { createdAt: { $gte: monthStart } } }, { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } }]).toArray(),
    db.collection('projects').aggregate([{ $match: { createdAt: { $gte: monthStart } } }, { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } }]).toArray(),
  ]);
  const trend = Array.from({ length: 6 }, (_, index) => { const date = new Date(monthStart); date.setUTCMonth(monthStart.getUTCMonth() + index); const key = { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 }; return { label: date.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' }), accounts: accountTrend.find(item => item._id.year === key.year && item._id.month === key.month)?.count || 0, projects: projectTrend.find(item => item._id.year === key.year && item._id.month === key.month)?.count || 0 }; });
  res.json({ summary: { contractors, laborers, activeProjects: projects, pendingVerifications }, recentActivity, trend });
}));

router.get('/projects', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const query = req.user.role === 'admin' ? {} : req.user.role === 'contractor' ? { contractorId: idParam(req.user.id) } : { workerIds: idParam(req.user.id) };
  const projects = await db.collection('projects').find(query).sort({ updatedAt: -1 }).limit(100).toArray();
  res.json({ projects });
}));
router.post('/projects', requireOrigin, authenticate, roles('contractor'), asyncRoute(async (req, res) => {
  const body = req.body || {}; const name = string(body.name, 120); const city = string(body.city, 100);
  if (name.length < 2 || city.length < 2) return res.status(400).json({ error: 'Project name and city are required.' });
  const db = await getDb(); const now = new Date();
  const project = { name, description: string(body.description, 1200), client: string(body.client, 120), address: string(body.address, 220), city, budget: Math.max(0, Number(body.budget) || 0), startDate: isoDate(body.startDate) ? body.startDate : null, endDate: isoDate(body.endDate) ? body.endDate : null, status: 'active', contractorId: idParam(req.user.id), contractorType: req.user.contractorType || 'local', workerIds: [], createdAt: now, updatedAt: now };
  const result = await db.collection('projects').insertOne(project); project._id = result.insertedId;
  await audit(db, req.user, 'project.created', 'project', project._id);
  res.status(201).json({ project });
}));
router.patch('/projects/:projectId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true });
  const body = req.body || {}; const update = { updatedAt: new Date() };
  for (const field of ['name', 'description', 'client', 'address', 'city']) if (body[field] !== undefined) update[field] = string(body[field], field === 'description' ? 1200 : 220);
  if (body.startDate !== undefined) update.startDate = isoDate(body.startDate) ? body.startDate : null;
  if (body.endDate !== undefined) update.endDate = isoDate(body.endDate) ? body.endDate : null;
  if (body.budget !== undefined) update.budget = Math.max(0, Number(body.budget) || 0);
  if (body.status !== undefined && ['active', 'on_hold', 'completed', 'archived'].includes(body.status)) update.status = body.status;
  await db.collection('projects').updateOne({ _id: project._id }, { $set: update });
  res.json({ project: { ...project, ...update } });
}));
router.get('/projects/:projectId/workers', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user);
  const workers = (project.workerIds || []).length ? await db.collection('users').find({ _id: { $in: project.workerIds }, role: 'labor' }, { projection: { passwordHash: 0 } }).sort({ name: 1 }).toArray() : [];
  res.json({ workers: workers.map(safeUser) });
}));
router.post('/projects/:projectId/workers', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true });
  const laborId = idParam(string(req.body?.laborId, 30));
  const labor = await db.collection('users').findOne({ _id: laborId, role: 'labor', verificationStatus: 'approved', accountStatus: 'active' }, { projection: { passwordHash: 0 } });
  if (!labor) return res.status(404).json({ error: 'Verified labor account not found.' });
  await db.collection('projects').updateOne({ _id: project._id }, { $addToSet: { workerIds: laborId }, $set: { updatedAt: new Date() } });
  await audit(db, req.user, 'project.worker_added', 'project', project._id, { laborId: laborId.toString() });
  res.json({ ok: true, worker: safeUser(labor) });
}));

router.get('/projects/:projectId/logs', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user);
  const logs = await db.collection('siteLogs').find({ projectId: project._id }).sort({ date: -1 }).limit(200).toArray();
  res.json({ logs });
}));
router.post('/projects/:projectId/logs', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true }); const body = req.body || {};
  if (!isoDate(body.date) || !['daily', 'weekly', 'monthly', 'yearly'].includes(body.period) || string(body.summary, 2000).length < 3) return res.status(400).json({ error: 'Add a valid date, report period, and work summary.' });
  const now = new Date(); const log = { projectId: project._id, contractorId: project.contractorId, date: body.date, period: body.period, summary: string(body.summary, 2000), workersPresent: Math.max(0, Math.min(1000, Number(body.workersPresent) || 0)), materials: Array.isArray(body.materials) ? body.materials.map(item => string(item, 120)).filter(Boolean).slice(0, 30) : string(body.materials, 500).split(',').map(item => item.trim()).filter(Boolean).slice(0, 30), conditions: string(body.conditions, 180), safetyNotes: string(body.safetyNotes, 1000), createdBy: idParam(req.user.id), createdAt: now, updatedAt: now };
  const result = await db.collection('siteLogs').insertOne(log); log._id = result.insertedId;
  await db.collection('projects').updateOne({ _id: project._id }, { $set: { updatedAt: now, lastLogAt: now } });
  await audit(db, req.user, 'site_log.created', 'siteLog', log._id);
  res.status(201).json({ log });
}));

router.post('/projects/:projectId/attendance', requireOrigin, authenticate, roles('contractor', 'admin'), localContractorOnly, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true }); const body = req.body || {};
  const laborId = idParam(string(body.laborId, 30)); const date = body.date;
  const validStatuses = ['present', 'absent', 'half_day', 'overtime'];
  if (!isoDate(date) || !validStatuses.includes(body.status)) return res.status(400).json({ error: 'Enter a valid shift date and status (present, absent, half_day, overtime).' });
  if (!(project.workerIds || []).some(id => id.toString() === laborId.toString())) return res.status(404).json({ error: 'Assign this worker to the project first.' });
  const hours = Number(body.hours) || 8; const dailyWage = Number(body.dailyWage) || 0;
  const record = { projectId: project._id, contractorId: project.contractorId, workerId: laborId, date, status: body.status, hours: Math.min(Math.max(hours, 0), 24), dailyWage: Math.round(Math.max(dailyWage, 0)), note: string(body.note, 250), createdBy: idParam(req.user.id), createdAt: new Date(), updatedAt: new Date() };
  const result = await db.collection('attendance').findOneAndUpdate({ projectId: project._id, workerId: laborId, date }, { $set: record }, { upsert: true, returnDocument: 'after' });
  await audit(db, req.user, 'attendance.recorded', 'project', project._id, { laborId: laborId.toString(), date, status: body.status });
  res.status(201).json({ attendance: result });
}));
router.patch('/attendance/:attendanceId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.attendanceId)) return res.status(400).json({ error: 'Invalid attendance ID.' });
  const attendanceId = new ObjectId(req.params.attendanceId);
  const record = await db.collection('attendance').findOne({ _id: attendanceId });
  if (!record) return res.status(404).json({ error: 'Attendance record not found.' });
  if (req.user.role !== 'admin' && record.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this record.' });
  if (record.voidedAt) return res.status(409).json({ error: 'This attendance record has already been voided.' });
  const body = req.body || {}; const validStatuses = ['present', 'absent', 'half_day', 'overtime'];
  if (body.status !== undefined && !validStatuses.includes(body.status)) return res.status(400).json({ error: 'Choose a valid attendance status.' });
  const update = {};
  if (body.status && validStatuses.includes(body.status)) update.status = body.status;
  if (body.hours !== undefined) update.hours = Math.min(Math.max(Number(body.hours) || 8, 0), 24);
  if (body.dailyWage !== undefined) update.dailyWage = Math.round(Math.max(Number(body.dailyWage) || 0, 0));
  if (body.note !== undefined) update.note = string(body.note, 250);
  update.updatedAt = new Date();
  await db.collection('attendanceHistory').insertOne({ attendanceId, tenantId: record.contractorId, projectId: record.projectId, workerId: record.workerId, action: 'updated', before: { status: record.status, hours: record.hours, dailyWage: record.dailyWage, note: record.note }, after: { status: update.status ?? record.status, hours: update.hours ?? record.hours, dailyWage: update.dailyWage ?? record.dailyWage, note: update.note ?? record.note }, reason: string(body.reason, 300), changedBy: idParam(req.user.id), createdAt: update.updatedAt });
  await db.collection('attendance').updateOne({ _id: attendanceId }, { $set: update });
  await audit(db, req.user, 'attendance.updated', 'attendance', attendanceId, { reason: string(body.reason, 300) });
  res.json({ ok: true });
}));
router.delete('/attendance/:attendanceId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.attendanceId)) return res.status(400).json({ error: 'Invalid attendance ID.' });
  const attendanceId = new ObjectId(req.params.attendanceId);
  const record = await db.collection('attendance').findOne({ _id: attendanceId });
  if (!record) return res.status(404).json({ error: 'Attendance record not found.' });
  if (req.user.role !== 'admin' && record.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this record.' });
  if (record.voidedAt) return res.status(409).json({ error: 'This attendance record has already been voided.' });
  const now = new Date();
  await db.collection('attendanceHistory').insertOne({ attendanceId, tenantId: record.contractorId, projectId: record.projectId, workerId: record.workerId, action: 'voided', before: record, changedBy: idParam(req.user.id), createdAt: now });
  await db.collection('attendance').updateOne({ _id: attendanceId, voidedAt: { $exists: false } }, { $set: { voidedAt: now, voidedBy: idParam(req.user.id), updatedAt: now } });
  await audit(db, req.user, 'attendance.voided', 'attendance', attendanceId);
  res.json({ ok: true, voided: true });
}));
router.get('/attendance/:attendanceId/history', authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.attendanceId)) return res.status(400).json({ error: 'Invalid attendance ID.' });
  const attendanceId = new ObjectId(req.params.attendanceId); const record = await db.collection('attendance').findOne({ _id: attendanceId });
  if (!record) return res.status(404).json({ error: 'Attendance record not found.' });
  if (req.user.role !== 'admin' && record.contractorId?.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this record.' });
  const changes = await db.collection('attendanceHistory').find({ attendanceId, tenantId: record.contractorId }).sort({ createdAt: -1 }).limit(100).toArray();
  res.json({ changes });
}));
router.get('/projects/:projectId/attendance', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user);
  const attendance = await db.collection('attendance').aggregate([{ $match: { projectId: project._id, voidedAt: { $exists: false } } }, { $lookup: { from: 'users', localField: 'workerId', foreignField: '_id', as: 'worker' } }, { $unwind: { path: '$worker', preserveNullAndEmptyArrays: true } }, { $project: { date: 1, status: 1, hours: 1, dailyWage: 1, note: 1, checkInAt: 1, checkOutAt: 1, late: 1, earlyDeparture: 1, 'worker._id': 1, 'worker.name': 1, 'worker.trade': 1 } }, { $sort: { date: -1 } }, { $limit: 300 }]).toArray();
  res.json({ attendance });
}));
router.get('/attendance/me', authenticate, roles('labor'), asyncRoute(async (req, res) => {
  const db = await getDb(); const uid = idParam(req.user.id);
  const attendance = await db.collection('attendance').aggregate([{ $match: { workerId: uid, voidedAt: { $exists: false } } }, { $sort: { date: -1 } }, { $limit: 180 }]).toArray();
  const totalEarned = attendance.filter(r => ['present','overtime','half_day'].includes(r.status)).reduce((sum, r) => sum + (Number(r.dailyWage) || 0) * (r.status === 'half_day' ? 0.5 : 1), 0);
  const daysWorked = attendance.filter(r => r.status === 'present' || r.status === 'overtime').length;
  res.json({ attendance, totalEarned: Math.round(totalEarned), daysWorked });
}));
router.delete('/projects/:projectId/logs/:logId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true });
  const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.logId)) return res.status(400).json({ error: 'Invalid log ID.' });
  const logId = new ObjectId(req.params.logId);
  const log = await db.collection('siteLogs').findOne({ _id: logId, projectId: project._id });
  if (!log) return res.status(404).json({ error: 'Log not found.' });
  await db.collection('siteLogs').deleteOne({ _id: logId });
  await audit(db, req.user, 'log.deleted', 'log', logId);
  res.json({ ok: true });
}));
router.delete('/projects/:projectId/materials/:materialId', requireOrigin, authenticate, roles('contractor', 'admin'), localContractorOnly, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true });
  const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.materialId)) return res.status(400).json({ error: 'Invalid material ID.' });
  const materialId = new ObjectId(req.params.materialId);
  const material = await db.collection('materials').findOne({ _id: materialId, projectId: project._id });
  if (!material) return res.status(404).json({ error: 'Material record not found.' });
  await db.collection('materials').deleteOne({ _id: materialId });
  if (material.unitCost > 0) await db.collection('expenses').deleteOne({ materialId });
  await audit(db, req.user, 'material.deleted', 'material', materialId);
  res.json({ ok: true });
}));
router.delete('/projects/:projectId/expenses/:expenseId', requireOrigin, authenticate, roles('contractor', 'admin'), localContractorOnly, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true });
  const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.expenseId)) return res.status(400).json({ error: 'Invalid expense ID.' });
  const expenseId = new ObjectId(req.params.expenseId);
  const expense = await db.collection('expenses').findOne({ _id: expenseId, projectId: project._id });
  if (!expense) return res.status(404).json({ error: 'Expense not found.' });
  await db.collection('expenses').deleteOne({ _id: expenseId });
  await audit(db, req.user, 'expense.deleted', 'expense', expenseId);
  res.json({ ok: true });
}));
router.delete('/projects/:projectId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true });
  await db.collection('projects').updateOne({ _id: project._id }, { $set: { status: 'archived', updatedAt: new Date() } });
  await audit(db, req.user, 'project.archived', 'project', project._id);
  res.json({ ok: true });
}));
router.delete('/jobs/:jobId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.jobId)) return res.status(400).json({ error: 'Invalid job ID.' });
  const jobId = new ObjectId(req.params.jobId);
  const job = await db.collection('jobs').findOne({ _id: jobId });
  if (!job) return res.status(404).json({ error: 'Job not found.' });
  if (req.user.role !== 'admin' && job.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this job.' });
  await db.collection('jobs').deleteOne({ _id: jobId });
  await db.collection('applications').deleteMany({ jobId });
  await audit(db, req.user, 'job.deleted', 'job', jobId);
  res.json({ ok: true });
}));
router.get('/projects/:projectId/materials', authenticate, localContractorOnly, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user);
  const materials = await db.collection('materials').find({ projectId: project._id }).sort({ date: -1 }).limit(300).toArray();
  res.json({ materials });
}));
router.post('/projects/:projectId/materials', requireOrigin, authenticate, roles('contractor', 'admin'), localContractorOnly, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true }); const body = req.body || {};
  const quantity = Number(body.quantity); const unitCost = Number(body.unitCost) || 0; const date = body.date;
  if (string(body.name, 140).length < 2 || !Number.isFinite(quantity) || quantity <= 0 || !isoDate(date) || (unitCost < 0 || !Number.isFinite(unitCost))) return res.status(400).json({ error: 'Enter a material, positive quantity, date, and valid unit cost.' });
  const material = { projectId: project._id, contractorId: project.contractorId, name: string(body.name, 140), quantity, unit: string(body.unit, 40) || 'unit', unitCost: Math.round(unitCost * 100) / 100, supplier: string(body.supplier, 120), date, notes: string(body.notes, 300), createdBy: idParam(req.user.id), createdAt: new Date() };
  const result = await db.collection('materials').insertOne(material); material._id = result.insertedId;
  if (material.unitCost > 0) await db.collection('expenses').insertOne({ projectId: project._id, contractorId: project.contractorId, description: `Materials: ${material.name}`, category: 'materials', amount: Math.round(material.quantity * material.unitCost * 100) / 100, currency: 'PKR', date, supplier: material.supplier, materialId: result.insertedId, createdBy: idParam(req.user.id), createdAt: new Date() });
  await audit(db, req.user, 'material.received', 'material', result.insertedId);
  res.status(201).json({ material });
}));
router.post('/projects/:projectId/expenses', requireOrigin, authenticate, roles('contractor', 'admin'), localContractorOnly, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user, { write: true }); const body = req.body || {};
  const amount = Number(body.amount); const date = body.date;
  if (string(body.description, 180).length < 2 || !Number.isFinite(amount) || amount <= 0 || !isoDate(date) || !['labor', 'materials', 'equipment', 'other'].includes(body.category)) return res.status(400).json({ error: 'Enter a description, positive amount, category, and valid date.' });
  const expense = { projectId: project._id, contractorId: project.contractorId, description: string(body.description, 180), category: body.category, amount: Math.round(amount * 100) / 100, currency: 'PKR', date, supplier: string(body.supplier, 120), createdBy: idParam(req.user.id), createdAt: new Date() };
  const result = await db.collection('expenses').insertOne(expense); expense._id = result.insertedId;
  await audit(db, req.user, 'expense.created', 'expense', expense._id);
  res.status(201).json({ expense });
}));
router.get('/projects/:projectId/expenses', authenticate, localContractorOnly, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user);
  const expenses = await db.collection('expenses').find({ projectId: project._id }).sort({ date: -1 }).limit(300).toArray();
  res.json({ expenses });
}));

router.get('/jobs', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const filter = req.user.role === 'contractor' ? { contractorId: idParam(req.user.id) } : req.user.role === 'admin' ? {} : { status: 'open' };
  const jobs = await db.collection('jobs').find(filter).sort({ createdAt: -1 }).limit(200).toArray();
  if (req.user.role === 'labor') {
    const applications = await db.collection('applications').find({ laborId: idParam(req.user.id) }, { projection: { jobId: 1, status: 1 } }).toArray();
    const applied = new Map(applications.map(item => [item.jobId.toString(), item.status]));
    return res.json({ jobs: jobs.map(job => ({ ...job, applicationStatus: applied.get(job._id.toString()) || null })) });
  }
  res.json({ jobs });
}));
router.post('/jobs', requireOrigin, authenticate, roles('contractor'), asyncRoute(async (req, res) => {
  if (req.user.verificationStatus !== 'approved') return res.status(403).json({ error: 'Complete account verification before publishing job openings.' });
  const body = req.body || {}; const title = string(body.title, 120); const trade = string(body.trade, 100); const location = string(body.location, 120); const openings = Number(body.openings);
  const dailyWage = Number(body.dailyWage) || 0; const isUrgent = body.isUrgent === true || body.isUrgent === 'true';
  if (title.length < 2 || trade.length < 2 || location.length < 2 || !Number.isInteger(openings) || openings < 1 || openings > 100 || string(body.description, 1500).length < 10) return res.status(400).json({ error: 'Complete the job title, trade, location, openings, and description.' });
  const db = await getDb(); const now = new Date(); const job = { title, trade, location, openings, description: string(body.description, 1500), dailyWage: Math.round(Math.max(dailyWage, 0)), isUrgent, projectId: body.projectId ? idParam(body.projectId) : null, contractorId: idParam(req.user.id), contractorName: req.user.companyName || req.user.name, status: 'open', createdAt: now, updatedAt: now };
  if (job.projectId) await projectForUser(db, job.projectId.toString(), req.user, { write: true });
  const result = await db.collection('jobs').insertOne(job); job._id = result.insertedId;
  await audit(db, req.user, 'job.created', 'job', job._id);
  res.status(201).json({ job });
}));
router.patch('/jobs/:jobId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.jobId)) return res.status(400).json({ error: 'Invalid job ID.' });
  const jobId = new ObjectId(req.params.jobId);
  const job = await db.collection('jobs').findOne({ _id: jobId });
  if (!job) return res.status(404).json({ error: 'Job not found.' });
  if (req.user.role !== 'admin' && job.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this job.' });
  const body = req.body || {}; const update = { updatedAt: new Date() };
  if (body.status && ['open', 'closed'].includes(body.status)) update.status = body.status;
  if (body.title && string(body.title, 120).length >= 2) update.title = string(body.title, 120);
  if (body.trade && string(body.trade, 100).length >= 2) update.trade = string(body.trade, 100);
  if (body.location && string(body.location, 120).length >= 2) update.location = string(body.location, 120);
  if (body.openings !== undefined) { const openings = Number(body.openings); if (Number.isInteger(openings) && openings >= 1) update.openings = openings; }
  if (body.dailyWage !== undefined) update.dailyWage = Math.round(Math.max(Number(body.dailyWage) || 0, 0));
  if (body.isUrgent !== undefined) update.isUrgent = body.isUrgent === true || body.isUrgent === 'true';
  if (body.description && string(body.description, 1500).length >= 10) update.description = string(body.description, 1500);
  await db.collection('jobs').updateOne({ _id: jobId }, { $set: update });
  await audit(db, req.user, `job.updated`, 'job', jobId);
  res.json({ ok: true });
}));
router.post('/jobs/:jobId/apply', requireOrigin, authenticate, roles('labor'), asyncRoute(async (req, res) => {
  if (req.user.verificationStatus !== 'approved') return res.status(403).json({ error: 'Complete account verification before applying to jobs.' });
  const db = await getDb(); const jobId = idParam(req.params.jobId); const job = await db.collection('jobs').findOne({ _id: jobId, status: 'open' });
  if (!job) return res.status(404).json({ error: 'This job is no longer open.' });
  const application = { jobId, contractorId: job.contractorId, laborId: idParam(req.user.id), note: string(req.body?.note, 500), status: 'submitted', createdAt: new Date(), updatedAt: new Date() };
  try { const result = await db.collection('applications').insertOne(application); application._id = result.insertedId; }
  catch (error) { if (error?.code === 11000) return res.status(409).json({ error: 'You have already applied to this job.' }); throw error; }
  await audit(db, req.user, 'job.applied', 'job', jobId);
  res.status(201).json({ application });
}));
router.get('/jobs/:jobId/applications', authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const job = await db.collection('jobs').findOne({ _id: idParam(req.params.jobId) });
  if (!job) return res.status(404).json({ error: 'Job not found.' });
  if (req.user.role !== 'admin' && job.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to these applications.' });
  const applications = await db.collection('applications').aggregate([{ $match: { jobId: job._id } }, { $lookup: { from: 'users', localField: 'laborId', foreignField: '_id', as: 'worker' } }, { $unwind: '$worker' }, { $project: { note: 1, status: 1, createdAt: 1, 'worker._id': 1, 'worker.name': 1, 'worker.email': 1, 'worker.trade': 1, 'worker.city': 1, 'worker.verificationStatus': 1 } }]).toArray();
  res.json({ applications });
}));
router.patch('/applications/:applicationId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const status = req.body?.status; if (!['shortlisted', 'accepted', 'rejected'].includes(status)) return res.status(400).json({ error: 'Choose shortlisted, accepted, or rejected.' });
  const db = await getDb(); const application = await db.collection('applications').findOne({ _id: idParam(req.params.applicationId) });
  if (!application) return res.status(404).json({ error: 'Application not found.' });
  if (req.user.role !== 'admin' && application.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this application.' });
  await db.collection('applications').updateOne({ _id: application._id }, { $set: { status, updatedAt: new Date(), reviewedBy: idParam(req.user.id) } });
  if (status === 'accepted') {
    const job = await db.collection('jobs').findOne({ _id: application.jobId });
    if (job?.projectId) await db.collection('projects').updateOne({ _id: job.projectId }, { $addToSet: { workerIds: application.laborId }, $set: { updatedAt: new Date() } });
  }
  await audit(db, req.user, `application.${status}`, 'application', application._id);
  res.json({ ok: true, status });
}));

// ── COMPANY AFFILIATIONS ───────────────────────────────────────────────────
router.get('/contractors/companies', authenticate, roles('labor', 'admin'), asyncRoute(async (_req, res) => {
  const db = await getDb(); const companies = await db.collection('users').find({ role: 'contractor', contractorType: 'company', accountStatus: 'active', verificationStatus: 'approved' }, { projection: { passwordHash: 0 } }).sort({ companyName: 1, name: 1 }).limit(200).toArray(); res.json({ companies: companies.map(safeUser) });
}));
router.get('/affiliations', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb();
  const filter = req.user.role === 'admin'
    ? {}
    : req.user.role === 'labor' ? { laborId: idParam(req.user.id) } : { contractorId: idParam(req.user.id) };
  const affiliations = await db.collection('affiliations').aggregate([
    { $match: filter },
    { $lookup: { from: 'users', localField: 'laborId', foreignField: '_id', as: 'labor' } },
    { $lookup: { from: 'users', localField: 'contractorId', foreignField: '_id', as: 'contractor' } },
    { $unwind: { path: '$labor', preserveNullAndEmptyArrays: true } },
    { $unwind: { path: '$contractor', preserveNullAndEmptyArrays: true } },
    { $project: { status: 1, message: 1, createdAt: 1, updatedAt: 1, 'labor._id': 1, 'labor.name': 1, 'labor.trade': 1, 'labor.city': 1, 'contractor._id': 1, 'contractor.name': 1, 'contractor.companyName': 1 } },
    { $sort: { updatedAt: -1 } },
  ]).toArray();
  res.json({ affiliations });
}));
router.post('/affiliations', requireOrigin, authenticate, roles('labor'), asyncRoute(async (req, res) => {
  const contractorId = idParam(string(req.body?.contractorId, 40));
  const db = await getDb();
  const contractor = await db.collection('users').findOne({ _id: contractorId, role: 'contractor', contractorType: 'company', accountStatus: 'active' });
  if (!contractor) return res.status(404).json({ error: 'Company contractor not found.' });
  const now = new Date();
  const affiliation = { laborId: idParam(req.user.id), contractorId, status: 'requested', message: string(req.body?.message, 500), createdAt: now, updatedAt: now };
  try { const result = await db.collection('affiliations').insertOne(affiliation); affiliation._id = result.insertedId; }
  catch (error) { if (error?.code === 11000) return res.status(409).json({ error: 'You already have an affiliation request with this company.' }); throw error; }
  await audit(db, req.user, 'affiliation.requested', 'affiliation', affiliation._id, { contractorId: contractorId.toString() });
  res.status(201).json({ affiliation });
}));
router.patch('/affiliations/:affiliationId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const status = req.body?.status;
  if (!['accepted', 'rejected'].includes(status)) return res.status(400).json({ error: 'Choose accepted or rejected.' });
  const db = await getDb(); const affiliationId = idParam(req.params.affiliationId);
  const affiliation = await db.collection('affiliations').findOne({ _id: affiliationId });
  if (!affiliation) return res.status(404).json({ error: 'Affiliation request not found.' });
  if (req.user.role !== 'admin' && affiliation.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this request.' });
  const now = new Date();
  await db.collection('affiliations').updateOne({ _id: affiliationId }, { $set: { status, reviewedBy: idParam(req.user.id), updatedAt: now } });
  if (status === 'accepted') {
    const company = await db.collection('users').findOne({ _id: affiliation.contractorId, role: 'contractor' }, { projection: { companyName: 1, name: 1 } });
    await db.collection('users').updateOne({ _id: affiliation.laborId, role: 'labor' }, { $set: { laborType: 'company', companyId: affiliation.contractorId, companyName: company?.companyName || company?.name || '', updatedAt: now } });
  }
  await audit(db, req.user, `affiliation.${status}`, 'affiliation', affiliationId);
  res.json({ ok: true, status });
}));

// ── LEFTOVER MATERIAL MARKETPLACE ──────────────────────────────────────────
router.get('/marketplace/materials', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const filter = {};
  if (req.user.role !== 'admin') filter.status = 'open';
  if (['open', 'reserved', 'sold', 'archived'].includes(req.query.status)) filter.status = req.query.status;
  const location = string(req.query.location, 100); if (location) filter.location = { $regex: location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const q = string(req.query.q, 100); if (q) filter.$or = [{ name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }, { description: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }];
  const listings = await db.collection('marketplaceMaterials').find(filter).sort({ createdAt: -1 }).limit(300).toArray();
  const sellerIds = listings.map(item => item.sellerId).filter(Boolean); const sellers = await db.collection('users').find({ _id: { $in: sellerIds } }, { projection: { passwordHash: 0 } }).toArray();
  const sellerMap = new Map(sellers.map(seller => [seller._id.toString(), safeUser(seller)]));
  res.json({ materials: listings.map(item => ({ ...item, seller: sellerMap.get(item.sellerId?.toString()) || null })) });
}));
router.post('/marketplace/materials', requireOrigin, authenticate, roles('contractor'), asyncRoute(async (req, res) => {
  if (req.user.verificationStatus !== 'approved') return res.status(403).json({ error: 'Complete account verification before listing materials.' });
  const body = req.body || {}; const quantity = Number(body.quantity); const askingPrice = Number(body.askingPrice); const commissionRate = Number(body.commissionRate || 7.5);
  if (string(body.name, 140).length < 2 || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(askingPrice) || askingPrice <= 0 || string(body.location, 120).length < 2 || commissionRate < 7 || commissionRate > 8) return res.status(400).json({ error: 'Enter material, quantity, price, location, and a commission between 7% and 8%.' });
  const now = new Date(); const material = { name: string(body.name, 140), quantity, availableQuantity: quantity, unit: string(body.unit, 40) || 'unit', askingPrice: Math.round(askingPrice * 100) / 100, location: string(body.location, 120), description: string(body.description, 600), commissionRate: Math.round(commissionRate * 100) / 100, sellerId: idParam(req.user.id), sellerName: req.user.companyName || req.user.name, status: 'open', createdAt: now, updatedAt: now };
  const result = await db.collection('marketplaceMaterials').insertOne(material); material._id = result.insertedId;
  await audit(db, req.user, 'marketplace.material_created', 'marketplaceMaterial', material._id);
  res.status(201).json({ material });
}));
router.patch('/marketplace/materials/:materialId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const materialId = idParam(req.params.materialId); const material = await db.collection('marketplaceMaterials').findOne({ _id: materialId });
  if (!material) return res.status(404).json({ error: 'Material listing not found.' });
  if (req.user.role !== 'admin' && material.sellerId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not own this listing.' });
  const body = req.body || {}; const update = { updatedAt: new Date() };
  for (const field of ['name', 'unit', 'location', 'description']) if (body[field] !== undefined) update[field] = string(body[field], field === 'description' ? 600 : 140);
  if (body.quantity !== undefined) { const quantity = Number(body.quantity); if (!Number.isFinite(quantity) || quantity <= 0) return res.status(400).json({ error: 'Quantity must be positive.' }); update.quantity = quantity; update.availableQuantity = Math.min(Number(material.availableQuantity ?? material.quantity), quantity); }
  if (body.askingPrice !== undefined) { const price = Number(body.askingPrice); if (!Number.isFinite(price) || price <= 0) return res.status(400).json({ error: 'Price must be positive.' }); update.askingPrice = Math.round(price * 100) / 100; }
  if (body.commissionRate !== undefined) { const rate = Number(body.commissionRate); if (rate < 7 || rate > 8) return res.status(400).json({ error: 'Commission must stay between 7% and 8%.' }); update.commissionRate = rate; }
  if (body.status && ['open', 'archived'].includes(body.status)) update.status = body.status;
  await db.collection('marketplaceMaterials').updateOne({ _id: materialId }, { $set: update }); await audit(db, req.user, 'marketplace.material_updated', 'marketplaceMaterial', materialId); res.json({ ok: true });
}));
router.delete('/marketplace/materials/:materialId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const materialId = idParam(req.params.materialId); const material = await db.collection('marketplaceMaterials').findOne({ _id: materialId });
  if (!material) return res.status(404).json({ error: 'Material listing not found.' });
  if (req.user.role !== 'admin' && material.sellerId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not own this listing.' });
  await db.collection('marketplaceMaterials').updateOne({ _id: materialId }, { $set: { status: 'archived', updatedAt: new Date() } }); await audit(db, req.user, 'marketplace.material_archived', 'marketplaceMaterial', materialId); res.json({ ok: true });
}));
router.post('/marketplace/materials/:materialId/interest', requireOrigin, authenticate, roles('contractor'), asyncRoute(async (req, res) => {
  const db = await getDb(); const materialId = idParam(req.params.materialId); const material = await db.collection('marketplaceMaterials').findOne({ _id: materialId, status: 'open' });
  if (!material) return res.status(404).json({ error: 'This material listing is no longer available.' });
  if (material.sellerId.toString() === req.user.id) return res.status(400).json({ error: 'You cannot request your own listing.' });
  const quantity = Number(req.body?.quantity || material.availableQuantity || material.quantity); if (!Number.isFinite(quantity) || quantity <= 0 || quantity > Number(material.availableQuantity ?? material.quantity)) return res.status(400).json({ error: 'Choose a quantity within the available amount.' });
  const unitPrice = Number(req.body?.agreedUnitPrice || material.askingPrice); const commissionRate = Number(material.commissionRate || 7.5); const total = Math.round(quantity * unitPrice * 100) / 100;
  const deal = { materialId, sellerId: material.sellerId, buyerId: idParam(req.user.id), quantity, unitPrice, totalAmount: total, commissionRate, commissionAmount: Math.round(total * commissionRate) / 100, commissionStatus: 'due', note: string(req.body?.note, 500), status: 'requested', createdAt: new Date(), updatedAt: new Date() };
  try { const result = await db.collection('materialDeals').insertOne(deal); deal._id = result.insertedId; } catch (error) { if (error?.code === 11000) return res.status(409).json({ error: 'You already requested this listing.' }); throw error; }
  await audit(db, req.user, 'marketplace.deal_requested', 'materialDeal', deal._id, { materialId: materialId.toString() }); res.status(201).json({ deal });
}));
router.get('/marketplace/deals', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const filter = req.user.role === 'admin' ? {} : { $or: [{ sellerId: idParam(req.user.id) }, { buyerId: idParam(req.user.id) }] };
  const deals = await db.collection('materialDeals').aggregate([{ $match: filter }, { $lookup: { from: 'marketplaceMaterials', localField: 'materialId', foreignField: '_id', as: 'material' } }, { $unwind: { path: '$material', preserveNullAndEmptyArrays: true } }, { $sort: { createdAt: -1 } }, { $limit: 300 }]).toArray(); res.json({ deals });
}));
router.patch('/marketplace/deals/:dealId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const status = req.body?.status; if (!['accepted', 'rejected', 'completed', 'settled'].includes(status)) return res.status(400).json({ error: 'Choose accepted, rejected, completed, or settled.' });
  const db = await getDb(); const dealId = idParam(req.params.dealId); const deal = await db.collection('materialDeals').findOne({ _id: dealId }); if (!deal) return res.status(404).json({ error: 'Material deal not found.' });
  if (req.user.role !== 'admin' && deal.sellerId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not manage this deal.' });
  if (status === 'settled' && req.user.role !== 'admin') return res.status(403).json({ error: 'Only an administrator can settle commission.' });
  const now = new Date();
  if (status === 'completed' && deal.status !== 'completed') {
    const quantity = Number(deal.quantity);
    const materialUpdate = await db.collection('marketplaceMaterials').updateOne({ _id: deal.materialId, status: 'open', availableQuantity: { $gte: quantity } }, { $inc: { availableQuantity: -quantity }, $set: { updatedAt: now } });
    if (!materialUpdate.matchedCount) return res.status(409).json({ error: 'The available quantity has changed. Review this deal before completing it.' });
    const material = await db.collection('marketplaceMaterials').findOne({ _id: deal.materialId }); const remaining = Number(material?.availableQuantity ?? 0);
    await db.collection('marketplaceMaterials').updateOne({ _id: deal.materialId }, { $set: { status: remaining <= 0 ? 'sold' : 'open', updatedAt: now } });
    await db.collection('materialDeals').updateOne({ _id: dealId }, { $set: { status, completedAt: now, commissionStatus: 'due', updatedAt: now } });
  } else {
    await db.collection('materialDeals').updateOne({ _id: dealId }, { $set: { status, ...(status === 'settled' ? { commissionStatus: 'settled', settledAt: now, settledBy: idParam(req.user.id) } : {}), updatedAt: now } });
  }
  await audit(db, req.user, `marketplace.deal_${status}`, 'materialDeal', dealId); res.json({ ok: true, status });
}));

// ── APPLICATION AND MARKETPLACE MESSAGES ───────────────────────────────────
router.get('/messages/stream', authenticate, asyncRoute(async (req, res) => {
  streamRealtime(req, res, `messages:${req.user.id}`);
}));
router.get('/conversations', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const uid = idParam(req.user.id); const rows = await db.collection('messages').find({ $or: [{ senderId: uid }, { recipientId: uid }] }).sort({ createdAt: -1 }).limit(1000).toArray();
  const latest = new Map(); for (const row of rows) { const other = row.senderId.toString() === req.user.id ? row.recipientId : row.senderId; if (!latest.has(other.toString())) latest.set(other.toString(), row); }
  const ids = [...latest.keys()].map(value => idParam(value)); const people = await db.collection('users').find({ _id: { $in: ids } }, { projection: { passwordHash: 0 } }).toArray(); const peopleMap = new Map(people.map(person => [person._id.toString(), safeUser(person)]));
  res.json({ conversations: [...latest.entries()].map(([otherId, lastMessage]) => ({ otherUser: peopleMap.get(otherId), lastMessage, unread: rows.filter(row => row.recipientId.toString() === req.user.id && row.senderId.toString() === otherId && !row.readAt).length })) });
}));
router.get('/messages/:otherUserId', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const otherId = idParam(req.params.otherUserId); const uid = idParam(req.user.id); const other = await db.collection('users').findOne({ _id: otherId, role: { $in: ['contractor', 'labor'] }, accountStatus: 'active' }, { projection: { passwordHash: 0 } });
  if (!other) return res.status(404).json({ error: 'Conversation participant not found.' });
  const messages = await db.collection('messages').find({ $or: [{ senderId: uid, recipientId: otherId }, { senderId: otherId, recipientId: uid }] }).sort({ createdAt: 1 }).limit(300).toArray();
  await db.collection('messages').updateMany({ senderId: otherId, recipientId: uid, readAt: null }, { $set: { readAt: new Date() } });
  res.json({ participant: safeUser(other), messages });
}));
router.post('/messages', requireOrigin, authenticate, roles('contractor', 'labor'), asyncRoute(async (req, res) => {
  const recipientId = idParam(string(req.body?.recipientId, 40)); const text = string(req.body?.text, 2000); if (!text) return res.status(400).json({ error: 'Write a message first.' });
  const db = await getDb(); const recipient = await db.collection('users').findOne({ _id: recipientId, role: { $in: ['contractor', 'labor'] }, accountStatus: 'active' }); if (!recipient) return res.status(404).json({ error: 'Recipient not found.' }); if (recipientId.toString() === req.user.id) return res.status(400).json({ error: 'You cannot message yourself.' });
  const message = { senderId: idParam(req.user.id), recipientId, text, applicationId: req.body?.applicationId ? idParam(req.body.applicationId) : null, createdAt: new Date(), readAt: null }; const result = await db.collection('messages').insertOne(message); message._id = result.insertedId;
  emitRealtime(`messages:${recipientId.toString()}`, { conversationId: req.user.id, message }); emitRealtime(`messages:${req.user.id}`, { conversationId: recipientId.toString(), message });
  await audit(db, req.user, 'message.sent', 'message', message._id, { recipientId: recipientId.toString() }); res.status(201).json({ message });
}));
router.patch('/messages/:messageId/read', requireOrigin, authenticate, asyncRoute(async (req, res) => { const db = await getDb(); const messageId = idParam(req.params.messageId); await db.collection('messages').updateOne({ _id: messageId, recipientId: idParam(req.user.id) }, { $set: { readAt: new Date() } }); res.json({ ok: true }); }));

router.get('/verification/me', authenticate, (req, res) => res.json({ verificationStatus: req.user.verificationStatus || 'unsubmitted', cnicMasked: req.user.cnicMasked || null, verificationNote: req.user.verificationNote || null, verificationSubmittedAt: req.user.verificationSubmittedAt || null }));
function validateDocumentDataUrl(value, { required = false, maxBytes = 5 * 1024 * 1024 } = {}) {
  if (!value) {
    if (required) {
      const err = new Error('Upload both sides of your CNIC.');
      err.status = 400;
      throw err;
    }
    return '';
  }
  if (typeof value !== 'string') {
    const err = new Error('Invalid document upload format.');
    err.status = 400;
    throw err;
  }
  const match = value.trim().match(/^data:(image\/jpeg|image\/png|image\/webp|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    const err = new Error('Documents must be JPEG, PNG, WebP, or PDF.');
    err.status = 400;
    throw err;
  }
  const mime = match[1];
  const raw = Buffer.from(match[2], 'base64');
  if (!raw.length || raw.length > maxBytes) {
    const err = new Error('Each document must be under 5 MB.');
    err.status = 400;
    throw err;
  }
  const sigOk =
    (mime === 'image/jpeg' && raw.length >= 3 && raw[0] === 0xff && raw[1] === 0xd8 && raw[2] === 0xff) ||
    (mime === 'image/png' && raw.length >= 4 && raw[0] === 0x89 && raw[1] === 0x50 && raw[2] === 0x4e && raw[3] === 0x47) ||
    (mime === 'image/webp' && raw.length >= 12 && raw.subarray(0, 4).toString('ascii') === 'RIFF' && raw.subarray(8, 12).toString('ascii') === 'WEBP') ||
    (mime === 'application/pdf' && raw.length >= 5 && raw.subarray(0, 5).toString('ascii') === '%PDF-');
  if (!sigOk) {
    const err = new Error('Uploaded file signature does not match its declared document type.');
    err.status = 400;
    throw err;
  }
  return `data:${mime};base64,${match[2]}`;
}

router.post('/verification/upload', requireOrigin, authenticate, roles('contractor', 'labor'), asyncRoute(async (req, res) => {
  const db = await getDb(); const now = new Date(); const body = req.body || {};
  if (req.user.verificationStatus === 'approved') return res.status(409).json({ error: 'Your account is already verified.' });
  const rawCnic = string(body.cnic, 20).replace(/[-\s]/g, '');
  if (!/^\d{13}$/.test(rawCnic)) return res.status(400).json({ error: 'Enter a valid 13-digit Pakistan CNIC number.' });
  const front = validateDocumentDataUrl(body.cnicFront, { required: true });
  const back = validateDocumentDataUrl(body.cnicBack, { required: true });
  const cert = validateDocumentDataUrl(body.document || '', { required: false });
  const cnicMasked = `${rawCnic.slice(0,5)}-*******-${rawCnic.slice(12)}`;
  const documentId = randomBytes(16).toString('hex');
  const verificationDoc = {
    documentId,
    userId: idParam(req.user.id),
    cnicMasked,
    cnicHash: hash(rawCnic),
    cnicEncrypted: encryptPayload(rawCnic),
    cnicFrontEncrypted: encryptPayload(front),
    cnicBackEncrypted: encryptPayload(back),
    certificateEncrypted: cert ? encryptPayload(cert) : '',
    status: 'pending',
    note: string(body.note || '', 500),
    submittedAt: now,
    updatedAt: now,
  };
  await db.collection('verificationDocuments').updateOne(
    { userId: idParam(req.user.id) },
    { $set: verificationDoc, $unset: { cnicRaw: '', cnicFront: '', cnicBack: '', certificate: '' } },
    { upsert: true }
  );
  await db.collection('users').updateOne(
    { _id: idParam(req.user.id) },
    { $set: { verificationStatus: 'pending', cnicMasked, verificationSubmittedAt: now, verificationMethod: 'cnic_upload', updatedAt: now } }
  );
  await audit(db, req.user, 'verification.uploaded', 'user', req.user.id, { cnicMasked, documentId });
  res.status(202).json({ ok: true, verificationStatus: 'pending', cnicMasked });
}));
router.post('/verification/request', requireOrigin, authenticate, roles('contractor', 'labor'), asyncRoute(async (req, res) => {
  const db = await getDb(); const now = new Date();
  if (req.user.verificationStatus === 'approved') return res.status(409).json({ error: 'Your account is already verified.' });
  await db.collection('users').updateOne({ _id: idParam(req.user.id) }, { $set: { verificationStatus: 'pending', verificationSubmittedAt: now, verificationMethod: 'manual_or_external', updatedAt: now } });
  await audit(db, req.user, 'verification.requested', 'user', req.user.id, { method: 'manual_or_external' });
  res.status(202).json({ ok: true, verificationStatus: 'pending' });
}));

router.get('/admin/overview', authenticate, roles('admin'), asyncRoute(async (_req, res) => {
  const db = await getDb();
  const [contractors, laborers, activeProjects, pendingVerifications, openJobs, recentActivity] = await Promise.all([
    db.collection('users').countDocuments({ role: 'contractor' }), db.collection('users').countDocuments({ role: 'labor' }), db.collection('projects').countDocuments({ status: 'active' }),
    db.collection('users').countDocuments({ role: { $in: ['contractor', 'labor'] }, verificationStatus: 'pending' }), db.collection('jobs').countDocuments({ status: 'open' }),
    db.collection('auditLogs').find().sort({ createdAt: -1 }).limit(12).toArray(),
  ]);
  res.json({ contractors, laborers, activeProjects, pendingVerifications, openJobs, recentActivity });
}));
router.get('/admin/users', authenticate, roles('admin'), asyncRoute(async (req, res) => {
  const filter = {}; if (['contractor', 'labor', 'admin'].includes(req.query.role)) filter.role = req.query.role;
  if (['pending', 'approved', 'rejected', 'unsubmitted'].includes(req.query.verification)) filter.verificationStatus = req.query.verification;
  const q = string(req.query.q, 100); if (q) filter.$or = [{ name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }, { email: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }];
  const db = await getDb(); const users = await db.collection('users').find(filter, { projection: { passwordHash: 0 } }).sort({ createdAt: -1 }).limit(300).toArray();
  res.json({ users: users.map(safeUser) });
}));
router.get('/admin/reviews', authenticate, roles('admin'), asyncRoute(async (req, res) => {
  const db = await getDb();
  const users = await db.collection('users').find({ role: { $in: ['contractor', 'labor'] }, verificationStatus: { $in: ['pending', 'resubmission_required'] } }, { projection: { passwordHash: 0 } }).sort({ updatedAt: 1 }).limit(100).toArray();
  const userIds = users.map(u => u._id);
  const docs = await db.collection('verificationDocuments').find({ userId: { $in: userIds } }).toArray();
  const docMap = new Map(docs.map(d => [d.userId.toString(), d]));
  await audit(db, req.user, 'verification.reviews_listed', 'verificationDocuments', 'queue', { count: users.length });
  res.set('Cache-Control', 'private, no-store').json({
    reviews: users.map(user => {
      const doc = docMap.get(user._id.toString());
      return {
        user: safeUser(user),
        requestedAt: user.verificationSubmittedAt || user.updatedAt,
        method: user.verificationMethod || 'manual_or_external',
        cnicMasked: user.cnicMasked || null,
        documentId: doc?.documentId || null,
        cnicFront: doc?.cnicFrontEncrypted ? decryptPayload(doc.cnicFrontEncrypted) : (doc?.cnicFront || null),
        cnicBack: doc?.cnicBackEncrypted ? decryptPayload(doc.cnicBackEncrypted) : (doc?.cnicBack || null),
        certificate: doc?.certificateEncrypted ? decryptPayload(doc.certificateEncrypted) : (doc?.certificate || null),
      };
    }),
  });
}));

router.get('/admin/verification-documents/:userId/:docType', authenticate, roles('admin'), asyncRoute(async (req, res) => {
  const docType = req.params.docType;
  if (!['cnicFront', 'cnicBack', 'certificate'].includes(docType)) {
    return res.status(400).json({ error: 'Invalid document type.' });
  }
  const db = await getDb();
  const targetId = idParam(req.params.userId);
  const doc = await db.collection('verificationDocuments').findOne({ userId: targetId });
  if (!doc) return res.status(404).json({ error: 'Verification document not found.' });
  const encryptedField = docType === 'cnicFront' ? doc.cnicFrontEncrypted : docType === 'cnicBack' ? doc.cnicBackEncrypted : doc.certificateEncrypted;
  const legacyField = docType === 'cnicFront' ? doc.cnicFront : docType === 'cnicBack' ? doc.cnicBack : doc.certificate;
  const dataUrl = encryptedField ? decryptPayload(encryptedField) : (legacyField || '');
  if (!dataUrl) return res.status(404).json({ error: 'Requested document is not available.' });
  await audit(db, req.user, 'verification.document_accessed', 'verificationDocument', targetId.toString(), { docType, documentId: doc.documentId || null });
  res.set('Cache-Control', 'private, no-store').json({ docType, dataUrl });
}));

router.patch('/admin/users/:userId/verification', requireOrigin, authenticate, roles('admin'), asyncRoute(async (req, res) => {
  const status = req.body?.status; if (!['approved', 'rejected', 'resubmission_required'].includes(status)) return res.status(400).json({ error: 'Choose approved, rejected, or resubmission_required.' });
  const db = await getDb(); const targetId = idParam(req.params.userId); const target = await db.collection('users').findOne({ _id: targetId, role: { $in: ['contractor', 'labor'] } });
  if (!target) return res.status(404).json({ error: 'Account not found.' });
  const note = string(req.body?.note, 300);
  await db.collection('users').updateOne({ _id: targetId }, { $set: { verificationStatus: status, verificationNote: note, verifiedBy: idParam(req.user.id), verifiedAt: new Date(), updatedAt: new Date() } });
  await db.collection('verificationDocuments').updateOne({ userId: targetId }, { $set: { status, reviewNote: note, reviewedAt: new Date(), reviewedBy: idParam(req.user.id) } });
  await audit(db, req.user, `verification.${status}`, 'user', targetId, { note });
  res.json({ ok: true, status });
}));
router.patch('/admin/users/:userId/status', requireOrigin, authenticate, roles('admin'), asyncRoute(async (req, res) => {
  const status = req.body?.status; if (!['active', 'suspended'].includes(status)) return res.status(400).json({ error: 'Choose active or suspended.' });
  const db = await getDb(); const targetId = idParam(req.params.userId);
  const result = await db.collection('users').updateOne({ _id: targetId, role: { $ne: 'admin' } }, { $set: { accountStatus: status, updatedAt: new Date() } });
  if (!result.matchedCount) return res.status(404).json({ error: 'Account not found.' });
  await audit(db, req.user, `user.${status}`, 'user', targetId);
  res.json({ ok: true, status });
}));
router.get('/reports/:logId.pdf', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const data = await reportData(db, req.params.logId, req.user); sendPdf(res, data);
}));
router.post('/reports/:logId/share', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const data = await reportData(db, req.params.logId, req.user);
  const token = randomBytes(32).toString('base64url'); const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.collection('reportShares').insertOne({ tokenHash: hash(token), logId: data.log._id, contractorId: data.project.contractorId, expiresAt, createdAt: new Date(), createdBy: idParam(req.user.id) });
  const base = (process.env.APP_BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const pdfUrl = `${base}/api/shared-report/${token}.pdf`;
  const text = `Site report: ${data.project.name} · ${data.log.date}\n${data.log.summary}\nPDF: ${pdfUrl}`;
  const phone = string(req.body?.recipient, 32).replace(/[^+0-9]/g, '');
  const waNumber = phone.startsWith('+') ? phone.slice(1) : phone;
  const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
  res.json({ url, pdfUrl, expiresAt });
}));
router.get('/shared-report/:token.pdf', asyncRoute(async (req, res) => {
  const token = string(req.params.token, 100).replace(/\.pdf$/, '');
  const db = await getDb(); const share = await db.collection('reportShares').findOne({ tokenHash: hash(token), expiresAt: { $gt: new Date() } });
  if (!share) return res.status(404).json({ error: 'This shared report is no longer available.' });
  const data = await reportData(db, share.logId.toString(), { id: share.contractorId.toString(), role: 'contractor' }, true);
  sendPdf(res, data);
}));

router.use((error, _req, res, _next) => {
  if (res.headersSent) return;
  if (error?.code === 'MONGODB_NOT_CONFIGURED') return res.status(503).json({ error: 'Account services are not configured yet. Add a MongoDB connection string to .env and restart the app.' });
  if (error?.name?.startsWith('Mongo')) {
    if (error?.name === 'MongoParseError') return res.status(503).json({ error: 'The MongoDB connection settings are invalid. Check MONGODB_URI in .env.' });
    return res.status(503).json({ error: 'The database connection failed. Check the MongoDB credentials, network access settings, and database user permissions.' });
  }
  const status = Number.isInteger(error?.status) ? error.status : 500;
  if (status >= 500) console.error('SiteBridge API error:', error?.name || 'UnknownError');
  res.status(status).json({ error: status >= 500 ? 'The request could not be completed. Please try again.' : error.message });
});

export function createApi() { return router; }
