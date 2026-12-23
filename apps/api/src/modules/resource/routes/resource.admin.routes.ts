import { Router } from 'express';

import { requireAuth, requireOwner } from '../../auth/middleware/auth.middleware.js';

import { requireTrustedOrigin } from '../../auth/middleware/csrf.middleware.js';

import {
  archiveResourceController,
  createResourceController,
  getResourceController,
  listResourcesController,
  updateResourceController,
} from '../controllers/resource.controller.js';

const router = Router();

router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

router.use(requireAuth, requireOwner);

router.get('/', listResourcesController);

router.get('/:id', getResourceController);

router.post('/', requireTrustedOrigin, createResourceController);

router.patch('/:id', requireTrustedOrigin, updateResourceController);

router.delete('/:id', requireTrustedOrigin, archiveResourceController);

export default router;
