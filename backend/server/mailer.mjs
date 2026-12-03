import nodemailer from 'nodemailer';

function readSmtpConfig() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  const from = process.env.SMTP_FROM?.trim() || (user ? `SiteBridge <${user}>` : '');
  const service = process.env.SMTP_SERVICE?.trim() || undefined;
  return { user, pass, host, port, secure, from, service };
}

export function isSmtpConfigured() {
  const cfg = readSmtpConfig();
  return Boolean(cfg.user && cfg.pass && cfg.from);
}

function createTransport() {
  const cfg = readSmtpConfig();
  if (!cfg.user || !cfg.pass) {
    const err = new Error('SMTP email service is not configured.');
    err.code = 'SMTP_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }
  return nodemailer.createTransport({
    ...(cfg.service ? { service: cfg.service } : { host: cfg.host, port: cfg.port, secure: cfg.secure }),
    auth: { user: cfg.user, pass: cfg.pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function verifySmtpConnection() {
  if (!isSmtpConfigured()) return { configured: false, verified: false };
  const transporter = createTransport();
  await transporter.verify();
  return { configured: true, verified: true };
}

export async function sendOtpEmail({ to, name, otp, purpose = 'verification' }) {
  if (!isSmtpConfigured()) return { sent: false, configured: false };
  const cfg = readSmtpConfig();
  const transporter = createTransport();
  const safeName = String(name || 'there').replace(/[<>]/g, '');
  const subject =
    purpose === 'verification'
      ? 'SiteBridge — Verify your email address'
      : 'SiteBridge — One-time verification code';

  await transporter.sendMail({
    from: cfg.from,
    to,
    subject,
    text: `Hello ${safeName},\n\nYour SiteBridge verification code is: ${otp}\n\nThis code expires in 10 minutes. Do not share it with anyone.\n\n— SiteBridge`,
    html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e6e8ec;border-radius:12px;">
      <p style="font-size:12px;letter-spacing:0.1em;color:#b57700;font-weight:700;margin:0 0 8px;">SITEBRIDGE SECURITY</p>
      <h2 style="margin:0 0 12px;color:#11110f;">Verify your account</h2>
      <p style="color:#4c5159;line-height:1.6;">Hello ${safeName}, use the one-time code below to verify your email address:</p>
      <div style="margin:20px 0;padding:16px;background:#11110f;color:#ffab00;font-size:28px;font-weight:700;letter-spacing:6px;text-align:center;border-radius:8px;">${otp}</div>
      <p style="color:#71767f;font-size:12px;">This code expires in 10 minutes and can only be used once.</p>
    </div>`,
  });
  return { sent: true, configured: true };
}

export async function sendPasswordResetEmail({ to, name, code }) {
  if (!isSmtpConfigured()) return { sent: false, configured: false };
  const cfg = readSmtpConfig();
  const transporter = createTransport();
  const safeName = String(name || 'there').replace(/[<>]/g, '');

  await transporter.sendMail({
    from: cfg.from,
    to,
    subject: 'SiteBridge — Password reset code',
    text: `Hello ${safeName},\n\nYour SiteBridge password reset code is: ${code}\n\nThis code expires in 15 minutes. If you did not request a password reset, ignore this email.\n\n— SiteBridge`,
    html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e6e8ec;border-radius:12px;">
      <p style="font-size:12px;letter-spacing:0.1em;color:#b57700;font-weight:700;margin:0 0 8px;">SITEBRIDGE ACCOUNT RECOVERY</p>
      <h2 style="margin:0 0 12px;color:#11110f;">Reset your password</h2>
      <p style="color:#4c5159;line-height:1.6;">Hello ${safeName}, enter this code on the password reset page to set a new password:</p>
      <div style="margin:20px 0;padding:16px;background:#11110f;color:#ffab00;font-size:28px;font-weight:700;letter-spacing:6px;text-align:center;border-radius:8px;">${code}</div>
      <p style="color:#71767f;font-size:12px;">This code expires in 15 minutes and invalidates all previous sessions once used.</p>
    </div>`,
  });
  return { sent: true, configured: true };
}
