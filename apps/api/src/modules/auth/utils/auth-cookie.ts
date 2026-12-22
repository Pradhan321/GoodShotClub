import type { CookieOptions, Request, Response } from 'express';

import { env } from '../../../config/env.js';

import { AUTH_COOKIE } from '../../../constants/auth.constants.js';

import type { TokenPair } from '../types/token.types.js';

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
};

const accessCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: '/api/v1',
};

const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: '/api/v1/auth',
};

export function setAuthCookies(res: Response, tokens: TokenPair): void {
  res.cookie(AUTH_COOKIE.ACCESS_TOKEN, tokens.accessToken, {
    ...accessCookieOptions,
    expires: tokens.accessTokenExpiresAt,
  });

  res.cookie(AUTH_COOKIE.REFRESH_TOKEN, tokens.refreshToken, {
    ...refreshCookieOptions,
    expires: tokens.refreshTokenExpiresAt,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(AUTH_COOKIE.ACCESS_TOKEN, accessCookieOptions);

  res.clearCookie(AUTH_COOKIE.REFRESH_TOKEN, refreshCookieOptions);
}

export function getAuthCookie(req: Request, name: string): string | undefined {
  const cookies = req.cookies as Record<string, unknown> | undefined;

  const value = cookies?.[name];

  return typeof value === 'string' && value.length > 0 && value.length <= 4096 ? value : undefined;
}
