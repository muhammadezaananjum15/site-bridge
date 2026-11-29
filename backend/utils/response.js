/**
 * Standard API Response and Utility Helpers
 */

export function success(res, data = {}, status = 200) {
  return res.status(status).json({ success: true, ...data });
}

export function failure(res, message = 'Request failed', status = 400) {
  return res.status(status).json({ success: false, error: message });
}
