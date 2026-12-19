import { connectMongoDB, disconnectMongoDB } from './mongodb.js';

import { connectRedis, disconnectRedis } from './redis.js';

import { logger } from '../lib/logger.js';

export async function connectDatabases(): Promise<void> {
  logger.info('Initializing database connections');

  try {
    await connectMongoDB();

    await connectRedis();

    logger.info('All database connections initialized successfully');
  } catch (error) {
    logger.error(
      {
        errorName: error instanceof Error ? error.name : 'UnknownError',
      },
      'Database initialization failed',
    );

    await Promise.allSettled([disconnectMongoDB(), disconnectRedis()]);

    throw error;
  }
}

export async function disconnectDatabases(): Promise<void> {
  logger.info('Closing database connections');

  const results = await Promise.allSettled([disconnectMongoDB(), disconnectRedis()]);

  const failed = results.some((result) => result.status === 'rejected');

  if (failed) {
    throw new Error('One or more database connections failed to close');
  }

  logger.info('All database connections closed successfully');
}
