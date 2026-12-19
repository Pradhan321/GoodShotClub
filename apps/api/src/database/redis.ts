import { Redis } from 'ioredis';

import { env } from '../config/env.js';
import { REDIS_CONFIG } from '../constants/database.constants.js';
import { logger } from '../lib/logger.js';

export const redisClient = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  enableReadyCheck: true,
  enableOfflineQueue: false,

  connectTimeout: REDIS_CONFIG.CONNECT_TIMEOUT_MS,

  commandTimeout: REDIS_CONFIG.COMMAND_TIMEOUT_MS,

  maxRetriesPerRequest: REDIS_CONFIG.MAX_RETRIES_PER_REQUEST,

  retryStrategy(times: number): number {
    return Math.min(times * REDIS_CONFIG.RETRY_BASE_DELAY_MS, REDIS_CONFIG.MAX_RETRY_DELAY_MS);
  },
});

redisClient.on('connect', () => {
  logger.info('Redis transport connection established');
});

redisClient.on('ready', () => {
  logger.info('Redis connection ready');
});

redisClient.on('close', () => {
  logger.warn('Redis connection closed');
});

redisClient.on('reconnecting', (delay: number) => {
  logger.warn(
    {
      retryDelayMs: delay,
    },
    'Redis connection reconnecting',
  );
});

redisClient.on('end', () => {
  logger.info('Redis connection ended');
});

redisClient.on('error', (error: Error) => {
  logger.error(
    {
      errorName: error.name,
    },
    'Redis connection error',
  );
});

export async function connectRedis(): Promise<void> {
  if (redisClient.status === 'ready') {
    return;
  }

  try {
    await redisClient.connect();

    const response = await redisClient.ping();

    if (response !== 'PONG') {
      throw new Error('Unexpected Redis ping response');
    }
  } catch (error) {
    redisClient.disconnect();

    throw error;
  }
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient.status === 'end') {
    return;
  }

  try {
    if (redisClient.status === 'ready') {
      await redisClient.quit();
    }
  } finally {
    redisClient.disconnect();
  }

  logger.info('Redis connection closed successfully');
}

export function isRedisConnected(): boolean {
  return redisClient.status === 'ready';
}

export async function isRedisReady(): Promise<boolean> {
  if (!isRedisConnected()) {
    return false;
  }

  try {
    return (await redisClient.ping()) === 'PONG';
  } catch {
    return false;
  }
}
