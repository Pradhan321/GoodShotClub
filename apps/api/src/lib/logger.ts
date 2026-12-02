import pino from 'pino';
import type { LoggerOptions } from 'pino';

import { env } from '../config/env.js';
import { APP_NAME, APP_VERSION } from '../constants/app.constants.js';

const loggerOptions: LoggerOptions = {
  level: env.LOG_LEVEL,

  base: {
    service: APP_NAME,
    version: APP_VERSION,
    environment: env.NODE_ENV,
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'password',
      'accessToken',
      'refreshToken',
      'token',
      'otp',
      'body.password',
      'body.accessToken',
      'body.refreshToken',
      'body.otp',
    ],
    censor: '[REDACTED]',
  },
};

if (env.NODE_ENV === 'development') {
  loggerOptions.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
      singleLine: false,
    },
  };
}

export const logger = pino(loggerOptions);
