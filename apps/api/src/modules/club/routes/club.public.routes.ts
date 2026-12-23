import { Router } from 'express';

import { getPublicClubSettingsController } from '../controllers/club-settings.public.controller.js';

const router = Router();

router.get('/settings', getPublicClubSettingsController);

export default router;
