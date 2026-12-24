import { Router } from 'express';

import { requireAuth, requireOwner } from '../../auth/middleware/auth.middleware.js';

import { requireTrustedOrigin } from '../../auth/middleware/csrf.middleware.js';

import {
  createAdminBookingController,
  getAdminAvailabilityController,
  getAdminBookingController,
  listAdminBookingsController,
  approveAdminBookingController,
  rejectAdminBookingController,
  cancelAdminBookingController,
  startAdminBookingController,
  completeAdminBookingController,
  markAdminBookingNoShowController,
} from '../controllers/booking.admin.controller.js';

const router = Router();

router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');

  next();
});

router.use(requireAuth, requireOwner);

// ==========================================
// BOOKING QUERIES
// ==========================================

router.get('/availability', getAdminAvailabilityController);

router.get('/', listAdminBookingsController);

router.get('/:id', getAdminBookingController);

// ==========================================
// BOOKING CREATION
// ==========================================

router.post('/', requireTrustedOrigin, createAdminBookingController);

// ==========================================
// BOOKING LIFECYCLE
// ==========================================

router.post('/:id/approve', requireTrustedOrigin, approveAdminBookingController);

router.post('/:id/reject', requireTrustedOrigin, rejectAdminBookingController);

router.post('/:id/cancel', requireTrustedOrigin, cancelAdminBookingController);

router.post('/:id/start', requireTrustedOrigin, startAdminBookingController);

router.post('/:id/complete', requireTrustedOrigin, completeAdminBookingController);

router.post('/:id/no-show', requireTrustedOrigin, markAdminBookingNoShowController);

export default router;
