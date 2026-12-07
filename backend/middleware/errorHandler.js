/**
 * Centralized Error Handler Middleware
 * Normalizes validation, authentication, database, and system errors
 * without leaking sensitive database internals or server stack traces.
 */

export function errorHandler(err, _req, res, _next) {
  if (res.headersSent) return;

  const errorName = String(err?.name || '');
  const errorCode = String(err?.code || '');
  const errorMessage = String(err?.message || '');
  const isDatabaseConnectionError =
    errorName.startsWith('Mongo') ||
    errorName.startsWith('Mongoose') ||
    errorCode === 'ECONNREFUSED' ||
    /server selection|timed out|ENOTFOUND|querySrv|MongoDB/i.test(errorMessage);

  // Handle MongoDB / Mongoose connection errors gracefully
  if (err?.code === 'MONGODB_NOT_CONFIGURED') {
    return res.status(503).json({
      error: 'Account services are not configured yet. Set MONGODB_URI in your environment.',
    });
  }

  if (isDatabaseConnectionError) {
    return res.status(503).json({
      error: 'Database connection failed. Verify MONGODB_URI, MongoDB Atlas network access, and database credentials.',
    });
  }

  // Handle Mongoose Validation Errors
  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({ error: messages.join(', ') || 'Validation failed.' });
  }

  // Handle Duplicate Key Errors
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'A record with this information already exists.' });
  }

  const status = Number.isInteger(err?.status) ? err.status : 500;
  if (status >= 500) {
    console.error('[SiteBridge Error]', err?.name || 'InternalError', err?.message);
  }

  return res.status(status).json({
    error: status >= 500 ? 'An unexpected error occurred. Please try again later.' : err.message,
  });
}
