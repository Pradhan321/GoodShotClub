import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { sendSuccess } from './utils/api-response.js';
import apiRouter from './routes/index.js';

import { corsOptions } from './config/cors.js';
import { helmetOptions } from './config/helmet.js';
import { httpLogger } from './middleware/http-logger.middleware.js';
import { notFoundHandler } from './middleware/not-found.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';

import { APP_NAME, APP_VERSION, API_PREFIX } from './constants/app.constants.js';

import {
  JSON_BODY_LIMIT,
  URL_ENCODED_BODY_LIMIT,
  URL_ENCODED_PARAMETER_LIMIT,
} from './constants/security.constants.js';

const app = express();

// Application settings
app.disable('x-powered-by');

// Request logging and tracking
app.use(httpLogger);

// Security middleware
app.use(helmet(helmetOptions));
app.use(cors(corsOptions));

// Request body parsing
app.use(
  express.json({
    limit: JSON_BODY_LIMIT,
  }),
);

app.use(
  express.urlencoded({
    extended: false,
    limit: URL_ENCODED_BODY_LIMIT,
    parameterLimit: URL_ENCODED_PARAMETER_LIMIT,
  }),
);
app.use(cookieParser());
// Application information
app.get('/', (_req, res) => {
  sendSuccess(res, `Welcome to ${APP_NAME}`, {
    version: APP_VERSION,
    apiPrefix: API_PREFIX,
  });
});

// Versioned API routes
app.use(API_PREFIX, apiRouter);

// Handle unmatched routes
app.use(notFoundHandler);

// Centralized error handling
app.use(errorHandler);

export default app;
