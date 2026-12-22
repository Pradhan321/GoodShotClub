import type { RequestHandler } from 'express';

import { loginSchema } from '@goodshotclub/validation';

import { AUTH_COOKIE } from '../../../constants/auth.constants.js';

import { UnauthorizedError } from '../../../errors/http.errors.js';

import { sendSuccess } from '../../../utils/api-response.js';

import { login, refresh, logout } from '../services/auth.service.js';

import { getAuthCookie, setAuthCookies, clearAuthCookies } from '../utils/auth-cookie.js';

export const loginController: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);

  const result = await login(input);

  setAuthCookies(res, result.tokens);

  sendSuccess(res, 'Login successful', {
    owner: result.owner,
  });
};

export const refreshController: RequestHandler = async (req, res) => {
  const refreshToken = getAuthCookie(req, AUTH_COOKIE.REFRESH_TOKEN);

  if (!refreshToken) {
    throw new UnauthorizedError('Refresh token required');
  }

  const result = await refresh(refreshToken);

  setAuthCookies(res, result.tokens);

  sendSuccess(res, 'Session refreshed successfully', {
    owner: result.owner,
  });
};

export const logoutController: RequestHandler = async (req, res) => {
  const accessToken = getAuthCookie(req, AUTH_COOKIE.ACCESS_TOKEN);

  const refreshToken = getAuthCookie(req, AUTH_COOKIE.REFRESH_TOKEN);

  await logout(accessToken, refreshToken);

  clearAuthCookies(res);

  sendSuccess(res, 'Logout successful', null);
};

export const getMeController: RequestHandler = (req, res) => {
  if (!req.owner) {
    throw new UnauthorizedError();
  }

  sendSuccess(res, 'Owner profile retrieved successfully', {
    owner: req.owner,
  });
};
