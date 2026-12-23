import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import publicRoutes from './public.routes.js';
import { authRouter } from '../modules/auth/routes/auth.routes.js';

import healthRouter from '../modules/health/health.routes.js';

const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/public', publicRoutes);
export default apiRouter;
