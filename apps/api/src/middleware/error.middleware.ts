import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { Error as MongooseError } from 'mongoose';

import { sendError } from '../utils/api-response.js';
import { AppError } from '../errors/app.error.js';
import { HTTP_STATUS } from '../constants/http.constants.js';
import { ERROR_CODE } from '../constants/error.constants.js';
import { logger } from '../lib/logger.js';
import { env } from '../config/env.js';

function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => ({
      field: issue.path.map(String).join('.') || 'request',
      message: 'Invalid field value',
    }));

    return new AppError(
      'Request validation failed',
      HTTP_STATUS.UNPROCESSABLE_ENTITY,
      ERROR_CODE.VALIDATION_ERROR,
      details,
    );
  }

  if (typeof error === 'object' && error !== null) {
    if ('type' in error) {
      switch (error.type) {
        case 'entity.parse.failed':
          return new AppError(
            'Request body contains invalid JSON',
            HTTP_STATUS.BAD_REQUEST,
            ERROR_CODE.INVALID_JSON,
          );

        case 'entity.too.large':
        case 'parameters.too.many':
          return new AppError(
            'Request payload exceeds the allowed limit',
            HTTP_STATUS.PAYLOAD_TOO_LARGE,
            ERROR_CODE.PAYLOAD_TOO_LARGE,
          );

        case 'encoding.unsupported':
        case 'charset.unsupported':
          return new AppError(
            'Unsupported request encoding',
            HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE,
            ERROR_CODE.UNSUPPORTED_MEDIA_TYPE,
          );

        case 'request.aborted':
        case 'request.size.invalid':
          return new AppError(
            'Invalid or incomplete request body',
            HTTP_STATUS.BAD_REQUEST,
            ERROR_CODE.BAD_REQUEST,
          );
      }
    }
  }

  return new AppError(
    'An unexpected error occurred',
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    ERROR_CODE.INTERNAL_SERVER_ERROR,
  );
}

export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const requestId = String(req.id ?? 'unknown');

  // Development-only Mongoose validation diagnostics.
  if (env.NODE_ENV === 'development' && error instanceof MongooseError.ValidationError) {
    logger.error(
      {
        requestId,
        validationFields: Object.entries(error.errors).map(([field, issue]) => ({
          field,
          kind: issue.kind,
          errorName: issue.name,
        })),
      },
      'Mongoose document validation failed',
    );
  }

  const normalizedError = normalizeError(error);

  const isUnexpected =
    !(error instanceof AppError) && normalizedError.code === ERROR_CODE.INTERNAL_SERVER_ERROR;

  if (isUnexpected) {
    logger.error(
      {
        requestId,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        code: normalizedError.code,
      },
      'Unexpected application error',
    );
  }

  sendError(res, {
    statusCode: normalizedError.statusCode,
    code: normalizedError.code,
    message: normalizedError.message,

    ...(normalizedError.details ? { details: normalizedError.details } : {}),
  });
};
