import { Router } from 'express';

import bookingPublicRoutes from '../modules/booking/routes/booking.public.routes.js';

import clubPublicRoutes from '../modules/club/routes/club.public.routes.js';

import resourcePublicRoutes from '../modules/resource/routes/resource.public.routes.js';

const router = Router();

router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

router.use('/resources', resourcePublicRoutes);

router.use('/club', clubPublicRoutes);

router.use('/bookings', bookingPublicRoutes);

export default router;
