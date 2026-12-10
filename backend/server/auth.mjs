import { createHash, randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';
import { getDb } from './db.mjs';

export const SESSION_COOKIE = 'sitebridge_session';
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const hash = value => createHash('sha256').update(value).digest('hex');

const GCM_ALGORITHM = 'aes-256-gcm';

function getEncryptionKey() {
  const rawKey = process.env.DOCUMENT_ENCRYPTION_KEY;
  if (!rawKey || !rawKey.trim()) {
    const error = new Error('Document encryption key is not configured.');
    error.code = 'DOCUMENT_ENCRYPTION_NOT_CONFIGURED';
    error.status = 503;
    throw error;
  }
  const buf = Buffer.from(rawKey.trim(), 'base64');
  if (buf.length === 32) return buf;
  return createHash('sha256').update(rawKey.trim()).digest();
}

export function isEncryptionConfigured() {
  return Boolean(process.env.DOCUMENT_ENCRYPTION_KEY && process.env.DOCUMENT_ENCRYPTION_KEY.trim());
}

export function encryptPayload(plaintext) {
  if (!plaintext) return '';
  const key = getEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(GCM_ALGORITHM, key, iv);
  let encrypted = cipher.update(String(plaintext), 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted}`;
}

export function decryptPayload(ciphertext) {
  if (!ciphertext || typeof ciphertext !== 'string') return '';
  const parts = ciphertext.split(':');
  if (parts.length !== 3) return '';
  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(parts[0], 'base64');
    const authTag = Buffer.from(parts[1], 'base64');
    if (iv.length !== 12 || authTag.length !== 16) return '';
    const decipher = createDecipheriv(GCM_ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(parts[2], 'base64', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch {
    return '';
  }
}

export function formatCnic(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length !== 13) return String(raw || '').trim();
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export function maskCnic(cnic) {
  const formatted = formatCnic(cnic);
  if (formatted.length === 15) {
    return `${formatted.slice(0, 6)}*******${formatted.slice(13)}`;
  }
  return formatted;
}
const publicUser = user => ({
  id: user._id.toString(), email: user.email, name: user.name, role: user.role,
  ...(user.role === 'contractor' ? { contractorType: user.contractorType, companyName: user.companyName } : {}),
  ...(user.role === 'labor' ? { laborType: user.laborType || 'local', companyName: user.companyName, companyId: user.companyId?.toString?.() || null } : {}),
  verificationStatus: user.verificationStatus || 'unsubmitted',
  ...(user.trade ? { trade: user.trade } : {}),
});

export async function createAccount(input) {
  const db = await getDb();
  const email = input.email.trim().toLowerCase();
  if (await db.collection('users').findOne({ email }, { projection: { _id: 1 } })) {
    const error = new Error('An account with this email already exists.'); error.status = 409; throw error;
  }
  const role = input.role;
  const user = {
    email, name: input.name.trim(), passwordHash: await bcrypt.hash(input.password, 12), role,
    contractorType: role === 'contractor' ? input.contractorType : undefined,
    laborType: role === 'labor' ? (input.laborType || 'local') : undefined,
    companyName: role === 'contractor' && input.contractorType === 'company' || role === 'labor' && input.laborType === 'company' ? input.companyName?.trim() : undefined,
    companyId: role === 'labor' && input.companyId ? toObjectId(input.companyId) : undefined,
    trade: role === 'labor' ? input.trade?.trim() : undefined,
    phone: input.phone?.trim() || undefined, city: input.city?.trim() || undefined,
    verificationStatus: 'unsubmitted', accountStatus: 'active', createdAt: new Date(), updatedAt: new Date(),
  };
  try {
    const result = await db.collection('users').insertOne(user);
    user._id = result.insertedId;
  } catch (error) {
    if (error?.code === 11000) { const conflict = new Error('An account with this email already exists.'); conflict.status = 409; throw conflict; }
    throw error;
  }
  return issueSession(db, user);
}

export async function login(input) {
  const db = await getDb();
  const user = await db.collection('users').findOne({ email: input.email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    const error = new Error('Email or password is incorrect.'); error.status = 401; throw error;
  }
  if (user.accountStatus === 'suspended') { const error = new Error('This account is suspended. Contact SiteBridge support.'); error.status = 403; throw error; }
  return issueSession(db, user);
}

async function issueSession(db, user) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await db.collection('sessions').insertOne({ tokenHash: hash(token), userId: user._id, expiresAt, createdAt: new Date() });
  return { token, expiresAt, user: publicUser(user) };
}

export async function sessionUser(token) {
  if (!token || token.length > 100) return null;
  const db = await getDb();
  const session = await db.collection('sessions').findOne({ tokenHash: hash(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const user = await db.collection('users').findOne({ _id: session.userId }, { projection: { passwordHash: 0 } });
  if (!user || user.accountStatus === 'suspended') return null;
  return publicUser(user);
}

export async function revokeSession(token) {
  if (!token) return;
  const db = await getDb();
  await db.collection('sessions').deleteOne({ tokenHash: hash(token) });
}

export async function seedAdmin() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!email || !password) return;
  const db = await getDb();
  const exists = await db.collection('users').findOne({ role: 'admin' }, { projection: { _id: 1 } });
  if (exists) return;
  await db.collection('users').updateOne({ email }, { $setOnInsert: {
    email, name: 'SiteBridge Administrator', passwordHash: await bcrypt.hash(password, 12), role: 'admin',
    verificationStatus: 'approved', accountStatus: 'active', createdAt: new Date(), updatedAt: new Date(),
  } }, { upsert: true });
}

export function toObjectId(value) {
  if (!ObjectId.isValid(value)) { const error = new Error('The requested record was not found.'); error.status = 404; throw error; }
  return new ObjectId(value);
}
export function userId(user) { return new ObjectId(user.id); }
