import { Router } from 'express';

import { requireAuth, requireOwner } from '../../auth/middleware/auth.middleware.js';

import { requireTrustedOrigin } from '../../auth/middleware/csrf.middleware.js';

import {
  createAdminWalkInController,
  listAdminWalkInsController,
  getAdminWalkInController,
  completeAdminWalkInController,
} from '../controllers/walk-in.admin.controller.js';

const router = Router();

router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');

  next();
});

router.use(requireAuth, requireOwner);

// ==========================================
// WALK-IN QUERIES
// ==========================================

router.get('/', listAdminWalkInsController);

router.get('/:id', getAdminWalkInController);

// ==========================================
// WALK-IN MUTATIONS
// ==========================================

router.post('/', requireTrustedOrigin, createAdminWalkInController);

router.post('/:id/complete', requireTrustedOrigin, completeAdminWalkInController);

export default router;
