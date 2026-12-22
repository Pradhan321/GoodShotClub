export const ARGON2_CONFIG = {
  MEMORY_COST: 65_536,
  TIME_COST: 3,
  PARALLELISM: 1,
  HASH_LENGTH: 32,
} as const;

export const JWT_CONFIG = {
  ALGORITHM: 'HS256',
  ISSUER: 'goodshotclub-api',
  AUDIENCE: 'goodshotclub-admin',
} as const;

export const AUTH_COOKIE = {
  ACCESS_TOKEN: 'gsc_access_token',
  REFRESH_TOKEN: 'gsc_refresh_token',
} as const;

export const AUTH_RATE_LIMIT = {
  MAX_ATTEMPTS: 5,
  WINDOW_SECONDS: 900,
} as const;
