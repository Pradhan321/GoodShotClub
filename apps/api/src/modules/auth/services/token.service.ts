import { randomUUID } from 'node:crypto';

import { SignJWT, jwtVerify } from 'jose';

import { z } from 'zod';

import { USER_ROLE } from '@goodshotclub/shared';

import { env } from '../../../config/env.js';

import { JWT_CONFIG } from '../../../constants/auth.constants.js';

import { UnauthorizedError } from '../../../errors/http.errors.js';

import type {
  TokenIdentity,
  TokenPair,
  AccessTokenClaims,
  RefreshTokenClaims,
} from '../types/token.types.js';

const accessSecret = Buffer.from(env.JWT_ACCESS_SECRET, 'hex');

const refreshSecret = Buffer.from(env.JWT_REFRESH_SECRET, 'hex');

const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/);

const tokenClaimsSchema = z.object({
  sub: objectIdSchema,
  sid: objectIdSchema,
  role: z.literal(USER_ROLE.OWNER),
  tokenType: z.enum(['access', 'refresh']),
  jti: z.uuid(),
  iat: z.number().int(),
  exp: z.number().int(),
});

async function signToken(
  identity: TokenIdentity,
  tokenType: 'access' | 'refresh',
  secret: Uint8Array,
  issuedAt: number,
  expiresAt: number,
): Promise<string> {
  return new SignJWT({
    sid: identity.sessionId,
    role: identity.role,
    tokenType,
  })
    .setProtectedHeader({
      alg: JWT_CONFIG.ALGORITHM,
      typ: 'JWT',
    })
    .setSubject(identity.userId)
    .setIssuer(JWT_CONFIG.ISSUER)
    .setAudience(JWT_CONFIG.AUDIENCE)
    .setJti(randomUUID())
    .setIssuedAt(issuedAt)
    .setExpirationTime(expiresAt)
    .sign(secret);
}

export async function createTokenPair(
  identity: TokenIdentity,
  sessionExpiresAt: Date,
): Promise<TokenPair> {
  const issuedAt = Math.floor(Date.now() / 1000);

  const refreshExpiration = Math.floor(sessionExpiresAt.getTime() / 1000);

  if (refreshExpiration <= issuedAt) {
    throw new UnauthorizedError('Session has expired');
  }

  const accessExpiration = Math.min(issuedAt + env.JWT_ACCESS_TTL_SECONDS, refreshExpiration);

  const [accessToken, refreshToken] = await Promise.all([
    signToken(identity, 'access', accessSecret, issuedAt, accessExpiration),
    signToken(identity, 'refresh', refreshSecret, issuedAt, refreshExpiration),
  ]);

  return {
    accessToken,
    refreshToken,
    accessTokenExpiresAt: new Date(accessExpiration * 1000),
    refreshTokenExpiresAt: new Date(refreshExpiration * 1000),
  };
}

async function verifyToken(token: string, expectedType: 'access' | 'refresh', secret: Uint8Array) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: [JWT_CONFIG.ALGORITHM],
      issuer: JWT_CONFIG.ISSUER,
      audience: JWT_CONFIG.AUDIENCE,
      typ: 'JWT',
      requiredClaims: ['sub', 'sid', 'role', 'tokenType', 'jti', 'iat', 'exp'],
    });

    const claims = tokenClaimsSchema.parse(payload);

    if (claims.tokenType !== expectedType) {
      throw new Error('Invalid token type');
    }

    return {
      userId: claims.sub,
      sessionId: claims.sid,
      role: claims.role,
      tokenId: claims.jti,
    };
  } catch {
    throw new UnauthorizedError('Invalid or expired authentication token');
  }
}

export async function verifyAccessToken(token: string): Promise<AccessTokenClaims> {
  const claims = await verifyToken(token, 'access', accessSecret);

  return {
    ...claims,
    tokenType: 'access',
  };
}

export async function verifyRefreshToken(token: string): Promise<RefreshTokenClaims> {
  const claims = await verifyToken(token, 'refresh', refreshSecret);

  return {
    ...claims,
    tokenType: 'refresh',
  };
}
