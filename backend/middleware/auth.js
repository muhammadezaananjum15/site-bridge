/**
 * Authentication and RBAC Middleware
 * Verifies caller origin, checks session validity against active sessions in MongoDB,
 * and enforces strict role-based access control (Admin, Contractor, Labor).
 */

import { sessionUser, SESSION_COOKIE } from '../../server/auth.mjs';

/**
 * Validates request origin against host to prevent CSRF
 */
export function requireOrigin(req, res, next) {
  const origin = req.get('origin');
  const host = req.get('host');
  try {
    if (!origin || new URL(origin).host.toLowerCase() !== String(host || '').toLowerCase()) {
      return res.status(403).json({ error: 'Request origin could not be verified.' });
    }
  } catch {
    return res.status(403).json({ error: 'Request origin could not be verified.' });
  }
  next();
}

/**
 * Authenticates user from session cookie or Authorization header
 */
export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[SESSION_COOKIE] || req.headers.authorization?.replace(/^Bearer\s+/, '');
    if (!token) {
      return res.status(401).json({ error: 'Sign in to continue.' });
    }
    const user = await sessionUser(token);
    if (!user) {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Role-based authorization guard
 * Restricts endpoint execution to specified user roles
 */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Your account is not authorized to perform this action.' });
    }
    next();
  };
}

/**
 * Local contractor restriction
 */
export function localContractorOnly(req, res, next) {
  if (req.user?.role === 'contractor' && req.user.contractorType !== 'local') {
    return res.status(403).json({ error: 'This feature is available to local contractor workspaces.' });
  }
  next();
}
