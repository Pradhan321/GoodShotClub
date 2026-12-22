import type { RequestHandler } from 'express';

import { USER_ROLE } from '@goodshotclub/shared';

import { AUTH_COOKIE } from '../../../constants/auth.constants.js';

import { UnauthorizedError, ForbiddenError } from '../../../errors/http.errors.js';

import { authenticate } from '../services/auth.service.js';

import { getAuthCookie } from '../utils/auth-cookie.js';

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const accessToken = getAuthCookie(req, AUTH_COOKIE.ACCESS_TOKEN);

  if (!accessToken) {
    throw new UnauthorizedError('Authentication required');
  }

  const result = await authenticate(accessToken);

  req.auth = result.user;
  req.owner = result.owner;

  next();
};

export const requireOwner: RequestHandler = (req, _res, next) => {
  if (!req.auth) {
    next(new UnauthorizedError());

    return;
  }

  if (req.auth.role !== USER_ROLE.OWNER) {
    next(new ForbiddenError());

    return;
  }

  next();
};
