import { Router } from 'express';

import {
  loginController,
  refreshController,
  logoutController,
  getMeController,
} from '../controllers/auth.controller.js';

import { requireAuth, requireOwner } from '../middleware/auth.middleware.js';

import { requireTrustedOrigin } from '../middleware/csrf.middleware.js';

import { loginRateLimit } from '../middleware/login-rate-limit.middleware.js';

const authRouter = Router();

authRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');

  next();
});

authRouter.post('/login', requireTrustedOrigin, loginRateLimit, loginController);

authRouter.post('/refresh', requireTrustedOrigin, refreshController);

authRouter.post('/logout', requireTrustedOrigin, logoutController);

authRouter.get('/me', requireAuth, requireOwner, getMeController);

export { authRouter };
