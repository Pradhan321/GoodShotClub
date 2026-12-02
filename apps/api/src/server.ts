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

import { registerGracefulShutdown } from './utils/graceful-shutdown.js';

const server = createServer(app);

registerGracefulShutdown({
  server,
});

server.requestTimeout = HTTP_REQUEST_TIMEOUT;
server.headersTimeout = HTTP_HEADERS_TIMEOUT;
server.keepAliveTimeout = HTTP_KEEP_ALIVE_TIMEOUT;

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    logger.fatal(
      {
        port: env.PORT,
        code: error.code,
      },
      'HTTP server port is already in use',
    );
  } else {
    logger.fatal({ err: error }, 'HTTP server initialization failed');
  }

  process.exitCode = 1;
});

server.listen(env.PORT, () => {
  logger.info(
    {
      port: env.PORT,
      apiUrl: env.API_URL,
      timezone: env.APP_TIMEZONE,
      nodeVersion: process.version,
    },
    'HTTP server started successfully',
  );
});
