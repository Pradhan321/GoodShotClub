import { Router } from 'express';

import {
  getHealthController,
  getLivenessController,
  getReadinessController,
} from './health.controller.js';

const healthRouter = Router();

healthRouter.get('/', getHealthController);

healthRouter.get('/live', getLivenessController);

healthRouter.get('/ready', getReadinessController);

export default healthRouter;
