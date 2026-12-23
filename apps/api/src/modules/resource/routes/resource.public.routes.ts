import { Router } from 'express';

import { listPublicResourcesController } from '../controllers/resource.public.controller.js';

const router = Router();

router.get('/', listPublicResourcesController);

export default router;
