/**
 * Central Backend API Router
 * Aggregates all modular route handlers under a unified router.
 */

import { Router } from 'express';
import contactRoutes from './contactRoutes.js';

const router = Router();

router.use('/contact', contactRoutes);

router.get('/status', (_req, res) => {
  res.json({
    status: 'online',
    version: '1.0.0',
    service: 'SiteBridge Backend API',
    timestamp: new Date().toISOString(),
  });
});

export default router;
