import { createHash } from 'node:crypto';

import type { RequestHandler } from 'express';

import { redisClient } from '../../../database/redis.js';

import { AUTH_RATE_LIMIT } from '../../../constants/auth.constants.js';

import { HTTP_STATUS } from '../../../constants/http.constants.js';

import { ERROR_CODE } from '../../../constants/error.constants.js';

import { AppError } from '../../../errors/app.error.js';

import { ServiceUnavailableError } from '../../../errors/http.errors.js';

const RATE_LIMIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])

if count == 1 or redis.call('TTL', KEYS[1]) < 0 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end

return {count, redis.call('TTL', KEYS[1])}
`;

export const loginRateLimit: RequestHandler = async (req, res, next) => {
  const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';

  const ipHash = createHash('sha256').update(ip).digest('hex');

  const key = `gsc:auth:login:ip:${ipHash}`;

  let result: unknown;

  try {
    result = await redisClient.eval(RATE_LIMIT_SCRIPT, 1, key, AUTH_RATE_LIMIT.WINDOW_SECONDS);
  } catch {
    throw new ServiceUnavailableError('Authentication temporarily unavailable');
  }

  if (
    !Array.isArray(result) ||
    result.length !== 2 ||
    typeof result[0] !== 'number' ||
    typeof result[1] !== 'number'
  ) {
    throw new ServiceUnavailableError('Authentication temporarily unavailable');
  }

  const [count, ttl] = result;

  res.setHeader('RateLimit-Limit', AUTH_RATE_LIMIT.MAX_ATTEMPTS);

  res.setHeader('RateLimit-Remaining', Math.max(0, AUTH_RATE_LIMIT.MAX_ATTEMPTS - count));

  res.setHeader('RateLimit-Reset', Math.max(0, ttl));

  if (count > AUTH_RATE_LIMIT.MAX_ATTEMPTS) {
    res.setHeader('Retry-After', Math.max(1, ttl));

    throw new AppError(
      'Too many login attempts. Try again later.',
      HTTP_STATUS.TOO_MANY_REQUESTS,
      ERROR_CODE.TOO_MANY_REQUESTS,
    );
  }

  next();
};
