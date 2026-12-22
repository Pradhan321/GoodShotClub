import type { RequestHandler } from 'express';

import { env } from '../../../config/env.js';

import { ForbiddenError } from '../../../errors/http.errors.js';

const adminOrigin = new URL(env.ADMIN_URL).origin;

export const requireTrustedOrigin: RequestHandler = (req, _res, next) => {
  const origin = req.get('origin');

  if (origin !== adminOrigin) {
    next(new ForbiddenError('Untrusted request origin'));

    return;
  }

  if (req.get('X-CSRF-Protection') !== '1') {
    next(new ForbiddenError('CSRF protection header required'));

    return;
  }

  next();
};
