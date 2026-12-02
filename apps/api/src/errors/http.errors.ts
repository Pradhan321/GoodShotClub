import { AppError } from './app.error.js';

import { ERROR_CODE } from '../constants/error.constants.js';

import { HTTP_STATUS } from '../constants/http.constants.js';

export class BadRequestError extends AppError {
  constructor(message = 'Invalid request') {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODE.BAD_REQUEST);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODE.UNAUTHORIZED);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Access denied') {
    super(message, HTTP_STATUS.FORBIDDEN, ERROR_CODE.FORBIDDEN);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, HTTP_STATUS.NOT_FOUND, ERROR_CODE.NOT_FOUND);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, HTTP_STATUS.CONFLICT, ERROR_CODE.CONFLICT);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service temporarily unavailable') {
    super(message, HTTP_STATUS.SERVICE_UNAVAILABLE, ERROR_CODE.SERVICE_UNAVAILABLE);
  }
}
