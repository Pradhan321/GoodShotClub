import type { UserRole } from '@goodshotclub/shared';

export interface TokenIdentity {
  userId: string;
  sessionId: string;
  role: UserRole;
}

export interface AccessTokenClaims extends TokenIdentity {
  tokenType: 'access';
  tokenId: string;
}

export interface RefreshTokenClaims extends TokenIdentity {
  tokenType: 'refresh';
  tokenId: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
}
