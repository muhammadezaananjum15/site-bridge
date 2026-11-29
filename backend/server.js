/**
 * SiteBridge Standalone & Serverless Backend Server
 * Production-ready Express application with CORS, centralized middleware,
 * and support for both local execution and Vercel Serverless Functions.
 */

import express from 'express';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import { createApi } from './server/api.mjs';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const port = process.env.PORT || process.env.BACKEND_PORT || 5000;

app.disable('x-powered-by');

// CORS middleware for cross-origin deployments (Vercel, local, custom domains)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Root health check endpoint for browser inspection & Vercel deployment verification
app.get('/', (_req, res) => {
  res.json({
    status: 'online',
    service: 'SiteBridge Backend API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/api/status',
      contact: '/api/contact',
      auth: '/api/auth/login',
      dashboard: '/api/dashboard',
      projects: '/api/projects',
      jobs: '/api/jobs'
    }
  });
});

// Ensure DB is connected before handling /api routes
app.use('/api', async (_req, _res, next) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('Database connection error in middleware:', err.message);
  }
  next();
});

// Mount full SiteBridge API router (includes all auth, projects, logs, jobs, admin, contact)
app.use('/api', createApi());

// Central error handler
app.use(errorHandler);

// Standalone runner (when run with `node server.js` locally or in containers)
if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  connectDB().then(() => {
    app.listen(port, () => {
      console.log(`SiteBridge Backend API running on http://localhost:${port}`);
    });
  }).catch((err) => {
    console.error('Backend startup error:', err);
  });
}

export default app;
