import { createServer } from 'node:http';
import process from 'node:process';

import app from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';

import {
  HTTP_REQUEST_TIMEOUT,
  HTTP_HEADERS_TIMEOUT,
  HTTP_KEEP_ALIVE_TIMEOUT,
} from './constants/security.constants.js';

import { connectDatabases, disconnectDatabases } from './database/index.js';

import { isMongoDBReady } from './database/mongodb.js';
import { isRedisReady } from './database/redis.js';

import { setAcceptingTraffic } from './modules/health/health.service.js';

import { registerGracefulShutdown } from './utils/graceful-shutdown.js';

const server = createServer(app);

server.requestTimeout = HTTP_REQUEST_TIMEOUT;
server.headersTimeout = HTTP_HEADERS_TIMEOUT;
server.keepAliveTimeout = HTTP_KEEP_ALIVE_TIMEOUT;

async function startServer(): Promise<void> {
  setAcceptingTraffic(false);

  await connectDatabases();

  const [mongodbReady, redisReady] = await Promise.all([isMongoDBReady(), isRedisReady()]);

  if (!mongodbReady || !redisReady) {
    throw new Error('Database readiness verification failed');
  }

  await new Promise<void>((resolve, reject) => {
    const handleStartupError = (error: Error): void => {
      reject(error);
    };

    server.once('error', handleStartupError);

    server.listen(env.PORT, () => {
      server.off('error', handleStartupError);
      resolve();
    });
  });

  registerGracefulShutdown({
    server,
    cleanup: disconnectDatabases,
  });

  setAcceptingTraffic(true);

  logger.info(
    {
      port: env.PORT,
      apiUrl: env.API_URL,
      timezone: env.APP_TIMEZONE,
      nodeVersion: process.version,
    },
    'HTTP server started successfully',
  );
}

async function handleStartupFailure(error: unknown): Promise<void> {
  setAcceptingTraffic(false);

  const errorName = error instanceof Error ? error.name : 'UnknownError';

  const errorCode = error instanceof Error && 'code' in error ? error.code : undefined;

  if (errorCode === 'EADDRINUSE') {
    logger.fatal(
      {
        port: env.PORT,
        code: errorCode,
      },
      'HTTP server port is already in use',
    );
  } else {
    logger.fatal(
      {
        errorName,
      },
      'Application startup failed',
    );
  }

  try {
    await disconnectDatabases();
  } catch {
    logger.error('Database cleanup after startup failure failed');
  }

  process.exitCode = 1;
}

void startServer().catch(handleStartupFailure);
