import { createServer } from 'node:http';
import type { Server } from 'node:http';

import process from 'node:process';

import mongoose from 'mongoose';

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

// ==========================================
// BACKGROUND JOB LIFECYCLE
// ==========================================

const BOOKING_EXPIRATION_INTERVAL_MS = 60_000;

const BOOKING_EXPIRATION_BATCH_SIZE = 100;

let stopBookingExpiration: (() => Promise<void>) | null = null;

let server: Server | null = null;

// ==========================================
// MODEL INITIALIZATION
// ==========================================

async function initializeDatabaseModels(): Promise<void> {
  const models = Object.values(mongoose.models);

  const results = await Promise.allSettled(
    models.map(async (model) => {
      await model.init();

      logger.debug(
        {
          model: model.modelName,
        },
        'Database model initialized',
      );
    }),
  );

  const failures = results.filter((result) => result.status === 'rejected');

  if (failures.length > 0) {
    throw new AggregateError(
      failures.map((result) => result.reason),
      'Database model initialization failed',
    );
  }

  logger.info(
    {
      initializedModels: models.length,
    },
    'Database models initialized successfully',
  );
}

// ==========================================
// APPLICATION CLEANUP
// ==========================================

async function cleanupApplication(): Promise<void> {
  setAcceptingTraffic(false);

  try {
    if (stopBookingExpiration !== null) {
      const stop = stopBookingExpiration;

      stopBookingExpiration = null;

      await stop();

      logger.info('Booking expiration scheduler stopped successfully');
    }
  } finally {
    await disconnectDatabases();
  }
}

// ==========================================
// APPLICATION STARTUP
// ==========================================

async function startServer(): Promise<void> {
  setAcceptingTraffic(false);

  // Connect infrastructure before loading models.

  await connectDatabases();

  const [mongodbReady, redisReady] = await Promise.all([isMongoDBReady(), isRedisReady()]);

  if (!mongodbReady || !redisReady) {
    throw new Error('Database readiness verification failed');
  }

  // Load the application after MongoDB is connected.

  const { default: app } = await import('./app.js');

  const { startBookingExpirationScheduler } =
    await import('./modules/booking/services/booking-expiration.scheduler.js');

  // Wait for all registered models.

  await initializeDatabaseModels();

  // Configure HTTP server.

  const httpServer = createServer(app);

  server = httpServer;

  httpServer.requestTimeout = HTTP_REQUEST_TIMEOUT;

  httpServer.headersTimeout = HTTP_HEADERS_TIMEOUT;

  httpServer.keepAliveTimeout = HTTP_KEEP_ALIVE_TIMEOUT;

  // Start background booking expiration.

  stopBookingExpiration = startBookingExpirationScheduler({
    intervalMs: BOOKING_EXPIRATION_INTERVAL_MS,

    batchSize: BOOKING_EXPIRATION_BATCH_SIZE,

    onResult: (result) => {
      if (result.failed > 0) {
        logger.warn(
          {
            scanned: result.scanned,
            expired: result.expired,
            skipped: result.skipped,
            failed: result.failed,
          },
          'Booking expiration batch completed with failures',
        );

        return;
      }

      if (result.scanned > 0) {
        logger.info(
          {
            scanned: result.scanned,
            expired: result.expired,
            skipped: result.skipped,
          },
          'Booking expiration batch completed',
        );
      }
    },

    onError: (error: unknown) => {
      logger.error(
        {
          errorName: error instanceof Error ? error.name : 'UnknownError',
        },
        'Booking expiration scheduler execution failed',
      );
    },
  });

  logger.info(
    {
      intervalMs: BOOKING_EXPIRATION_INTERVAL_MS,
      batchSize: BOOKING_EXPIRATION_BATCH_SIZE,
    },
    'Booking expiration scheduler started successfully',
  );

  // Start accepting HTTP connections.

  await new Promise<void>((resolve, reject) => {
    const handleStartupError = (error: Error): void => {
      reject(error);
    };

    httpServer.once('error', handleStartupError);

    httpServer.listen(env.PORT, () => {
      httpServer.off('error', handleStartupError);

      resolve();
    });
  });

  // Register existing graceful shutdown handler.

  registerGracefulShutdown({
    server: httpServer,

    cleanup: cleanupApplication,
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

// ==========================================
// STARTUP FAILURE HANDLING
// ==========================================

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
    if (server?.listening) {
      const httpServer = server;

      await new Promise<void>((resolve, reject) => {
        httpServer.close((closeError) => {
          if (closeError) {
            reject(closeError);

            return;
          }

          resolve();
        });
      });
    }
  } catch {
    logger.error('HTTP server cleanup after startup failure failed');
  }

  try {
    await cleanupApplication();
  } catch {
    logger.error('Application cleanup after startup failure failed');
  }

  process.exitCode = 1;
}

void startServer().catch(handleStartupFailure);
