/**
 * Contact Routes
 * Routes for public inquiry submissions and administrative review.
 */

import { Router } from 'express';
import { submitContact, listContacts } from '../controllers/contactController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public submission with rate limiting
router.post('/', rateLimiter({ max: 8, windowMs: 15 * 60 * 1000 }), submitContact);

// Admin-only listing of customer inquiries
router.get('/', authenticate, authorize('admin'), listContacts);

export default router;
