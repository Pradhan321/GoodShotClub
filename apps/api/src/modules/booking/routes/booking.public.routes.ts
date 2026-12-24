import { Router } from 'express';

import {
  createPublicBookingController,
  getPublicAvailabilityController,
} from '../controllers/booking.public.controller.js';

const router = Router();

router.get('/availability', getPublicAvailabilityController);

router.post('/', createPublicBookingController);

export default router;
