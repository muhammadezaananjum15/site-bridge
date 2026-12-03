import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nextEnv from '@next/env';
import express from 'express';
import cookieParser from 'cookie-parser';
import next from 'next';
import { createApi } from './backend/server/api.mjs';
import { seedAdmin } from './backend/server/auth.mjs';

const { loadEnvConfig } = nextEnv;
const root = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.join(root, 'frontend');
loadEnvConfig(root);
loadEnvConfig(appDir);

const dev = process.env.NODE_ENV !== 'production';
const port = Number(process.env.PORT || 3000);
const nextApp = next({ dev, dir: appDir, webpack: true });
const handle = nextApp.getRequestHandler();

await nextApp.prepare();
const server = express();
server.disable('x-powered-by');
server.use((req, res, nextMiddleware) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  nextMiddleware();
});
server.use(express.json({ limit: '6mb' }));
server.use(cookieParser());
server.use('/api', (_req, res, nextMiddleware) => {
  res.setHeader('Cache-Control', 'no-store');
  nextMiddleware();
});
server.use('/api', createApi());
server.use((req, res) => handle(req, res));
server.listen(port, '0.0.0.0', () => {
  console.log(`SiteBridge listening at http://localhost:${port}`);
  if (process.env.ADMIN_BOOTSTRAP_EMAIL && process.env.ADMIN_BOOTSTRAP_PASSWORD) {
    seedAdmin().catch(error => console.error('Admin bootstrap unavailable:', error?.name || 'UnknownError'));
  }
});
