import type { CorsOptions } from 'cors';

import { env } from './env.js';
import { CORS_MAX_AGE } from '../constants/security.constants.js';

const allowedOrigins = new Set([new URL(env.WEB_URL).origin, new URL(env.ADMIN_URL).origin]);

export const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }

    callback(null, allowedOrigins.has(origin));
  },

  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],

  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-CSRF-Protection'],

  exposedHeaders: ['X-Request-ID'],

  credentials: true,

  maxAge: CORS_MAX_AGE,

  optionsSuccessStatus: 204,
};
