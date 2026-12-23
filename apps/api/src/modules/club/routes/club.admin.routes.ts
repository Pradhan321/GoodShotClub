import { Router } from 'express';

import { requireAuth, requireOwner } from '../../auth/middleware/auth.middleware.js';

import { requireTrustedOrigin } from '../../auth/middleware/csrf.middleware.js';

import {
  getClubSettingsController,
  updateClubSettingsController,
} from '../controllers/club-settings.controller.js';

const router = Router();

router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

router.use(requireAuth, requireOwner);

router.get('/settings', getClubSettingsController);

router.patch('/settings', requireTrustedOrigin, updateClubSettingsController);

export default router;
