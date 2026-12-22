import { Types } from 'mongoose';

import { USER_ROLE } from '@goodshotclub/shared';

import { env } from '../../../config/env.js';

import { UnauthorizedError } from '../../../errors/http.errors.js';

import { AuthSessionModel } from '../models/session.model.js';

import { createTokenPair, verifyRefreshToken } from './token.service.js';

import { hashToken, compareTokenHash } from '../utils/token-hash.js';

import type { TokenIdentity, TokenPair } from '../types/token.types.js';

type RevocationReason =
  'logout' | 'token_reuse' | 'password_changed' | 'account_disabled' | 'manual';

export async function createSession(ownerId: string): Promise<TokenPair> {
  const sessionId = new Types.ObjectId();

  const expiresAt = new Date(
    Math.floor(Date.now() / 1000) * 1000 + env.JWT_REFRESH_TTL_SECONDS * 1000,
  );

  const identity: TokenIdentity = {
    userId: ownerId,
    sessionId: sessionId.toString(),
    role: USER_ROLE.OWNER,
  };

  const tokens = await createTokenPair(identity, expiresAt);

  await AuthSessionModel.create({
    _id: sessionId,
    ownerId,
    refreshTokenHash: hashToken(tokens.refreshToken),
    expiresAt,
    lastUsedAt: new Date(),
  });

  return tokens;
}

export async function getActiveSession(sessionId: string, ownerId: string) {
  return AuthSessionModel.findOne({
    _id: sessionId,
    ownerId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
}

export async function revokeSession(
  sessionId: string,
  ownerId: string,
  reason: RevocationReason,
): Promise<void> {
  await AuthSessionModel.updateOne(
    {
      _id: sessionId,
      ownerId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
        revocationReason: reason,
      },
    },
  );
}

export async function revokeAllOwnerSessions(
  ownerId: string,
  reason: RevocationReason,
): Promise<void> {
  await AuthSessionModel.updateMany(
    {
      ownerId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
        revocationReason: reason,
      },
    },
  );
}

export async function rotateSession(refreshToken: string): Promise<TokenPair> {
  const claims = await verifyRefreshToken(refreshToken);

  const session = await AuthSessionModel.findOne({
    _id: claims.sessionId,
    ownerId: claims.userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  }).select('+refreshTokenHash');

  if (!session) {
    throw new UnauthorizedError('Invalid or expired session');
  }

  if (!compareTokenHash(refreshToken, session.refreshTokenHash)) {
    await revokeSession(claims.sessionId, claims.userId, 'token_reuse');

    throw new UnauthorizedError('Session has been revoked');
  }

  const tokens = await createTokenPair(
    {
      userId: claims.userId,
      sessionId: claims.sessionId,
      role: claims.role,
    },
    session.expiresAt,
  );

  const result = await AuthSessionModel.updateOne(
    {
      _id: session._id,
      ownerId: claims.userId,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
      refreshTokenHash: session.refreshTokenHash,
    },
    {
      $set: {
        refreshTokenHash: hashToken(tokens.refreshToken),
        lastUsedAt: new Date(),
      },
    },
  );

  if (result.modifiedCount !== 1) {
    await revokeSession(claims.sessionId, claims.userId, 'token_reuse');

    throw new UnauthorizedError('Session is no longer valid');
  }

  return tokens;
}
