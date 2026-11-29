import { Router } from 'express';
import PDFDocument from 'pdfkit';
import { createHash, randomBytes } from 'node:crypto';
import { getDb } from './db.mjs';
import { createAccount, login, revokeSession, sessionUser, SESSION_COOKIE, toObjectId, userId } from './auth.mjs';
import contactRoutes from '../routes/contactRoutes.js';

const router = Router();
router.use('/contact', contactRoutes);
const authAttempts = new Map();
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_ATTEMPT_LIMIT = 12;
const hash = value => createHash('sha256').update(value).digest('hex');
const string = (value, max = 180) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const idParam = value => toObjectId(value);
const isoDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
const safeUser = user => ({ id: user._id.toString(), name: user.name, email: user.email, role: user.role, contractorType: user.contractorType, companyName: user.companyName, trade: user.trade, city: user.city, verificationStatus: user.verificationStatus, accountStatus: user.accountStatus, createdAt: user.createdAt });

function requireOrigin(req, res, next) {
  const origin = req.get('origin');
  const host = req.get('host');
  try {
    if (!origin) return res.status(403).json({ error: 'Request origin could not be verified.' });
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(host || '').toLowerCase();
    const isSameHost = originHost === requestHost;
    const isVercel = originHost.endsWith('.vercel.app') || originHost.includes('sitebridge');
    const allowed = [
      process.env.FRONTEND_URL ? new URL(process.env.FRONTEND_URL).host.toLowerCase() : null,
      process.env.APP_BASE_URL ? new URL(process.env.APP_BASE_URL).host.toLowerCase() : null,
      process.env.ALLOWED_ORIGIN ? new URL(process.env.ALLOWED_ORIGIN).host.toLowerCase() : null,
    ].filter(Boolean);
    if (isSameHost || isVercel || allowed.includes(originHost)) {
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

router.post('/auth/signup', requireOrigin, limitAuthAttempts, asyncRoute(async (req, res) => {
  const body = req.body || {};
  const role = body.role;
  if (!['contractor', 'labor'].includes(role)) return res.status(400).json({ error: 'Choose contractor or labor.' });
  const password = string(body.password, 128);
  if (!emailPattern.test(string(body.email, 254)) || password.length < 12 || password.length > 128 || Buffer.byteLength(password, 'utf8') > 72 || string(body.name, 80).length < 2) return res.status(400).json({ error: 'Enter a valid name and email, and a password between 12 and 72 UTF-8 bytes.' });
  if (role === 'contractor' && !['local', 'company'].includes(body.contractorType)) return res.status(400).json({ error: 'Choose local contractor or company contractor.' });
  if (role === 'contractor' && body.contractorType === 'company' && string(body.companyName, 120).length < 2) return res.status(400).json({ error: 'Enter the registered company name.' });
  const result = await createAccount({ ...body, email: string(body.email, 254), password, name: string(body.name, 80), contractorType: body.contractorType, companyName: string(body.companyName, 120), phone: string(body.phone, 30), city: string(body.city, 100), trade: string(body.trade, 100) });
  setSessionCookie(res, result.token, result.expiresAt, result.user.role);
  const redirect = result.user.role === 'labor' ? '/dashboard/labor' : '/dashboard/contractor';
  res.status(201).json({ user: result.user, redirect });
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
      db.collection('attendance').find({ workerId: uid }).sort({ date: -1 }).limit(30).toArray(),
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
  const body = req.body || {}; const validStatuses = ['present', 'absent', 'half_day', 'overtime'];
  const update = {};
  if (body.status && validStatuses.includes(body.status)) update.status = body.status;
  if (body.hours !== undefined) update.hours = Math.min(Math.max(Number(body.hours) || 8, 0), 24);
  if (body.dailyWage !== undefined) update.dailyWage = Math.round(Math.max(Number(body.dailyWage) || 0, 0));
  if (body.note !== undefined) update.note = string(body.note, 250);
  update.updatedAt = new Date();
  await db.collection('attendance').updateOne({ _id: attendanceId }, { $set: update });
  await audit(db, req.user, 'attendance.updated', 'attendance', attendanceId);
  res.json({ ok: true });
}));
router.delete('/attendance/:attendanceId', requireOrigin, authenticate, roles('contractor', 'admin'), asyncRoute(async (req, res) => {
  const db = await getDb(); const { ObjectId } = await import('mongodb');
  if (!ObjectId.isValid(req.params.attendanceId)) return res.status(400).json({ error: 'Invalid attendance ID.' });
  const attendanceId = new ObjectId(req.params.attendanceId);
  const record = await db.collection('attendance').findOne({ _id: attendanceId });
  if (!record) return res.status(404).json({ error: 'Attendance record not found.' });
  if (req.user.role !== 'admin' && record.contractorId.toString() !== req.user.id) return res.status(403).json({ error: 'You do not have access to this record.' });
  await db.collection('attendance').deleteOne({ _id: attendanceId });
  await audit(db, req.user, 'attendance.deleted', 'attendance', attendanceId);
  res.json({ ok: true });
}));
router.get('/projects/:projectId/attendance', authenticate, asyncRoute(async (req, res) => {
  const db = await getDb(); const project = await projectForUser(db, req.params.projectId, req.user);
  const attendance = await db.collection('attendance').aggregate([{ $match: { projectId: project._id } }, { $lookup: { from: 'users', localField: 'workerId', foreignField: '_id', as: 'worker' } }, { $unwind: { path: '$worker', preserveNullAndEmptyArrays: true } }, { $project: { date: 1, status: 1, hours: 1, dailyWage: 1, note: 1, 'worker._id': 1, 'worker.name': 1, 'worker.trade': 1 } }, { $sort: { date: -1 } }, { $limit: 300 }]).toArray();
  res.json({ attendance });
}));
router.get('/attendance/me', authenticate, roles('labor'), asyncRoute(async (req, res) => {
  const db = await getDb(); const uid = idParam(req.user.id);
  const attendance = await db.collection('attendance').aggregate([{ $match: { workerId: uid } }, { $sort: { date: -1 } }, { $limit: 180 }]).toArray();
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

router.get('/verification/me', authenticate, (req, res) => res.json({ verificationStatus: req.user.verificationStatus || 'unsubmitted', cnicMasked: req.user.cnicMasked || null, verificationNote: req.user.verificationNote || null, verificationSubmittedAt: req.user.verificationSubmittedAt || null }));
router.post('/verification/upload', requireOrigin, authenticate, roles('contractor', 'labor'), asyncRoute(async (req, res) => {
  const db = await getDb(); const now = new Date(); const body = req.body || {};
  if (req.user.verificationStatus === 'approved') return res.status(409).json({ error: 'Your account is already verified.' });
  const rawCnic = string(body.cnic, 20).replace(/[-\s]/g, '');
  if (!/^\d{13}$/.test(rawCnic)) return res.status(400).json({ error: 'Enter a valid 13-digit Pakistan CNIC number.' });
  if (!body.cnicFront || !body.cnicBack) return res.status(400).json({ error: 'Upload both sides of your CNIC.' });
  const front = string(body.cnicFront, 2_000_000); const back = string(body.cnicBack, 2_000_000);
  const cert = string(body.document || '', 2_000_000);
  const cnicMasked = `${rawCnic.slice(0,5)}-*******-${rawCnic.slice(12)}`;
  const verificationDoc = { userId: idParam(req.user.id), cnicMasked, cnicRaw: rawCnic, cnicFront: front, cnicBack: back, certificate: cert, status: 'pending', note: string(body.note || '', 500), submittedAt: now };
  await db.collection('verificationDocuments').updateOne({ userId: idParam(req.user.id) }, { $set: verificationDoc }, { upsert: true });
  await db.collection('users').updateOne({ _id: idParam(req.user.id) }, { $set: { verificationStatus: 'pending', cnicMasked, verificationSubmittedAt: now, verificationMethod: 'cnic_upload', updatedAt: now } });
  await audit(db, req.user, 'verification.uploaded', 'user', req.user.id, { cnicMasked });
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
router.get('/admin/reviews', authenticate, roles('admin'), asyncRoute(async (_req, res) => {
  const db = await getDb();
  const users = await db.collection('users').find({ role: { $in: ['contractor', 'labor'] }, verificationStatus: 'pending' }, { projection: { passwordHash: 0 } }).sort({ updatedAt: 1 }).limit(100).toArray();
  const userIds = users.map(u => u._id);
  const docs = await db.collection('verificationDocuments').find({ userId: { $in: userIds } }).toArray();
  const docMap = new Map(docs.map(d => [d.userId.toString(), d]));
  res.json({ reviews: users.map(user => ({ user: safeUser(user), requestedAt: user.verificationSubmittedAt || user.updatedAt, method: user.verificationMethod || 'manual_or_external', cnicMasked: user.cnicMasked || null, cnicFront: docMap.get(user._id.toString())?.cnicFront || null, cnicBack: docMap.get(user._id.toString())?.cnicBack || null, certificate: docMap.get(user._id.toString())?.certificate || null })) });
}));
router.patch('/admin/users/:userId/verification', requireOrigin, authenticate, roles('admin'), asyncRoute(async (req, res) => {
  const status = req.body?.status; if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Choose approved or rejected.' });
  const db = await getDb(); const targetId = idParam(req.params.userId); const target = await db.collection('users').findOne({ _id: targetId, role: { $in: ['contractor', 'labor'] } });
  if (!target) return res.status(404).json({ error: 'Account not found.' });
  await db.collection('users').updateOne({ _id: targetId }, { $set: { verificationStatus: status, verificationNote: string(req.body?.note, 300), verifiedBy: idParam(req.user.id), verifiedAt: new Date(), updatedAt: new Date() } });
  await audit(db, req.user, `verification.${status}`, 'user', targetId, { note: string(req.body?.note, 300) });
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
