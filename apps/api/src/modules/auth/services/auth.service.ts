import { ACCOUNT_STATUS, type OwnerProfile } from '@goodshotclub/shared';

import type { LoginInput } from '@goodshotclub/validation';

import { UnauthorizedError } from '../../../errors/http.errors.js';

import { OwnerModel } from '../models/owner.model.js';

import { hashPassword, verifyPassword, passwordNeedsRehash } from './password.service.js';

import {
  createSession,
  rotateSession,
  revokeSession,
  getActiveSession,
} from './session.service.js';

import { verifyAccessToken, verifyRefreshToken } from './token.service.js';

import { toOwnerProfile } from '../utils/owner.mapper.js';

import type { TokenPair } from '../types/token.types.js';

interface AuthenticationResult {
  owner: OwnerProfile;
  tokens: TokenPair;
}

let dummyHashPromise: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
  dummyHashPromise ??= hashPassword('InternalDummyPasswordNotUsedForLogin');

  return dummyHashPromise;
}

export async function login(input: LoginInput): Promise<AuthenticationResult> {
  const owner = await OwnerModel.findOne({
    email: input.email,
  }).select('+passwordHash');

  const passwordHash = owner?.passwordHash ?? (await getDummyHash());

  const validPassword = await verifyPassword(input.password, passwordHash);

  if (!owner || !validPassword || owner.status !== ACCOUNT_STATUS.ACTIVE) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const ownerUpdates: {
    lastLoginAt: Date;
    passwordHash?: string;
  } = {
    lastLoginAt: new Date(),
  };

  if (passwordNeedsRehash(owner.passwordHash)) {
    ownerUpdates.passwordHash = await hashPassword(input.password);
  }

  const updateResult = await OwnerModel.updateOne(
    {
      _id: owner._id,
      status: ACCOUNT_STATUS.ACTIVE,
      passwordHash: owner.passwordHash,
    },
    {
      $set: ownerUpdates,
    },
    {
      runValidators: true,
    },
  );

  if (updateResult.matchedCount !== 1) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const tokens = await createSession(owner._id.toString());

  return {
    owner: toOwnerProfile(owner),
    tokens,
  };
}

export async function refresh(refreshToken: string): Promise<AuthenticationResult> {
  const claims = await verifyRefreshToken(refreshToken);

  const owner = await OwnerModel.findOne({
    _id: claims.userId,
    status: ACCOUNT_STATUS.ACTIVE,
  });

  if (!owner) {
    await revokeSession(claims.sessionId, claims.userId, 'account_disabled');

    throw new UnauthorizedError('Invalid or expired session');
  }

  const tokens = await rotateSession(refreshToken);

  return {
    owner: toOwnerProfile(owner),
    tokens,
  };
}

export async function authenticate(accessToken: string) {
  const claims = await verifyAccessToken(accessToken);

  const [owner, session] = await Promise.all([
    OwnerModel.findOne({
      _id: claims.userId,
      status: ACCOUNT_STATUS.ACTIVE,
    }),

    getActiveSession(claims.sessionId, claims.userId),
  ]);

  if (!owner || !session) {
    throw new UnauthorizedError('Invalid or expired session');
  }

  return {
    owner: toOwnerProfile(owner),
    user: {
      userId: claims.userId,
      sessionId: claims.sessionId,
      role: claims.role,
    },
  };
}

export async function logout(accessToken?: string, refreshToken?: string): Promise<void> {
  const claims = await Promise.all([
    accessToken ? verifyAccessToken(accessToken).catch(() => null) : Promise.resolve(null),

    refreshToken ? verifyRefreshToken(refreshToken).catch(() => null) : Promise.resolve(null),
  ]);

  for (const claim of claims) {
    if (claim) {
      await revokeSession(claim.sessionId, claim.userId, 'logout');
    }
  }
}
