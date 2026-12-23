import { Router } from 'express';

import clubAdminRoutes from '../modules/club/routes/club.admin.routes.js';

import resourceAdminRoutes from '../modules/resource/routes/resource.admin.routes.js';

const router = Router();

router.use('/resources', resourceAdminRoutes);

router.use('/club', clubAdminRoutes);

export default router;
