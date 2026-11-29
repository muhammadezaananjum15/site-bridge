/**
 * SiteBridge Standalone Backend Server
 * Production-ready Express application with Helmet, CORS, and centralized middleware.
 */

import express from 'express';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import apiRouter from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const port = process.env.BACKEND_PORT || 5000;

app.disable('x-powered-by');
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

// Mount modular API router
app.use('/api', apiRouter);

// Central error handler
app.use(errorHandler);

export async function startServer() {
  await connectDB();
  return app.listen(port, () => {
    console.log(`SiteBridge Backend API running on port ${port}`);
  });
}

export default app;
