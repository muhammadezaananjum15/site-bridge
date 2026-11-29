/**
 * Rate Limiter Middleware
 * Protects authentication and critical endpoints from brute force and denial of service.
 */

const rateLimits = new Map();

export function rateLimiter({ windowMs = 15 * 60 * 1000, max = 15, message = 'Too many requests. Please wait a few minutes.' } = {}) {
  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const client = rateLimits.get(key);

    if (!client || client.resetAt <= now) {
      if (rateLimits.size >= 10000) {
        for (const [k, v] of rateLimits) {
          if (v.resetAt <= now) rateLimits.delete(k);
        }
      }
      rateLimits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (client.count >= max) {
      res.set('Retry-After', String(Math.ceil((client.resetAt - now) / 1000)));
      return res.status(429).json({ error: message });
    }

    client.count += 1;
    next();
  };
}
