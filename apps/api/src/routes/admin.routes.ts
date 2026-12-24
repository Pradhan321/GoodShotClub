import { Router } from 'express';

import bookingAdminRoutes from '../modules/booking/routes/booking.admin.routes.js';

import clubAdminRoutes from '../modules/club/routes/club.admin.routes.js';

import resourceAdminRoutes from '../modules/resource/routes/resource.admin.routes.js';

import walkInAdminRoutes from '../modules/walk-in/routes/walk-in.admin.routes.js';

const router = Router();

router.use('/resources', resourceAdminRoutes);

router.use('/club', clubAdminRoutes);

router.use('/bookings', bookingAdminRoutes);

router.use('/walk-ins', walkInAdminRoutes);

export default router;
