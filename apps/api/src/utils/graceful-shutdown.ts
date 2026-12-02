import process from 'node:process';

import type { Server } from 'node:http';

import { PROCESS_EXIT_CODE, SHUTDOWN_TIMEOUT_MS } from '../constants/server.constants.js';

import { logger } from '../lib/logger.js';

import { setAcceptingTraffic } from '../modules/health/health.service.js';

type ShutdownSignal = 'SIGINT' | 'SIGTERM';

type CleanupHandler = () => void | Promise<void>;

interface GracefulShutdownOptions {
  server: Server;
  cleanup?: CleanupHandler;
}

export function registerGracefulShutdown({ server, cleanup }: GracefulShutdownOptions): void {
  let isShuttingDown = false;

  async function shutdown(signal: ShutdownSignal): Promise<void> {
    if (isShuttingDown) {
      logger.warn({ signal }, 'Shutdown is already in progress');

      return;
    }

    isShuttingDown = true;

    setAcceptingTraffic(false);

    logger.info({ signal }, 'Graceful shutdown initiated');

    const forceShutdownTimer = setTimeout(() => {
      logger.error(
        {
          timeout: SHUTDOWN_TIMEOUT_MS,
        },
        'Graceful shutdown timed out',
      );

      server.closeAllConnections();

      process.exit(PROCESS_EXIT_CODE.FAILURE);
    }, SHUTDOWN_TIMEOUT_MS);

    try {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);

            return;
          }

          resolve();
        });
      });

      logger.info('HTTP server closed successfully');

      if (cleanup) {
        await cleanup();
      }

      logger.info('Graceful shutdown completed successfully');

      process.exitCode = PROCESS_EXIT_CODE.SUCCESS;
    } catch (error) {
      logger.error({ err: error }, 'Graceful shutdown failed');

      server.closeAllConnections();

      process.exit(PROCESS_EXIT_CODE.FAILURE);
    } finally {
      clearTimeout(forceShutdownTimer);
    }
  }

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}
