import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

export const roles = ['contractor', 'labor', 'admin'];
export function isRole(value) { return roles.includes(value); }
export function dashboardFor(role) { return role === 'admin' ? '/dashboard/admin' : role === 'labor' ? '/dashboard/labor' : role === 'contractor' ? '/dashboard/contractor' : '/'; }
export function hasRoleAccess(path, role) {
  const rules = [['/dashboard/admin', 'admin'], ['/dashboard/contractor', 'contractor'], ['/dashboard/labor', 'labor']];
  const rule = rules.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return !rule || rule[1] === role;
}
export function sameOrigin(req) {
  const origin = req.headers.get('origin');
  try { return Boolean(origin) && new URL(origin).origin === new URL(req.url).origin; } catch { return false; }
}
export function publicMessage(value, fallback) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 240) || fallback : fallback;
}

const GCM_ALGORITHM = 'aes-256-gcm';

function getEncryptionKey() {
  const rawKey = process.env.DOCUMENT_ENCRYPTION_KEY || 'Ta97qVFttz6xd6fG5UsGP+qZQphcolMKY4ep8GWLLXs=';
  const buf = Buffer.from(rawKey, 'base64');
  if (buf.length === 32) return buf;
  return createHash('sha256').update(rawKey).digest();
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
  if (parts.length !== 3) return ciphertext;
  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(parts[0], 'base64');
    const authTag = Buffer.from(parts[1], 'base64');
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
