import { Router } from 'express';

import { requireAuth, requireOwner } from '../../auth/middleware/auth.middleware.js';

import { requireTrustedOrigin } from '../../auth/middleware/csrf.middleware.js';

import {
  createAdminBookingController,
  getAdminAvailabilityController,
  getAdminBookingController,
  listAdminBookingsController,
} from '../controllers/booking.admin.controller.js';

const router = Router();

router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

router.use(requireAuth, requireOwner);

router.get('/availability', getAdminAvailabilityController);

router.get('/', listAdminBookingsController);

router.get('/:id', getAdminBookingController);

router.post('/', requireTrustedOrigin, createAdminBookingController);

export default router;
