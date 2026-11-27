// Edge-safe utilities — NO Node.js built-ins, runs in Next.js middleware (Edge Runtime)

export const roles = ['contractor', 'labor', 'admin'];
export function isRole(value) { return roles.includes(value); }

export function dashboardFor(role) {
  return role === 'admin' ? '/dashboard/admin'
    : role === 'labor' ? '/dashboard/labor'
    : role === 'contractor' ? '/dashboard/contractor'
    : '/';
}

export function hasRoleAccess(path, role) {
  const rules = [
    ['/dashboard/admin', 'admin'],
    ['/dashboard/contractor', 'contractor'],
    ['/dashboard/labor', 'labor'],
  ];
  const rule = rules.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return !rule || rule[1] === role;
}

export function sameOrigin(req) {
  const origin = req.headers.get('origin');
  try { return Boolean(origin) && new URL(origin).origin === new URL(req.url).origin; }
  catch { return false; }
}

export function publicMessage(value, fallback) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 240) || fallback
    : fallback;
}
