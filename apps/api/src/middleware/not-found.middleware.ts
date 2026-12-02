import type { RequestHandler } from 'express';

import { AppError } from '../errors/app.error.js';

import { HTTP_STATUS } from '../constants/http.constants.js';

import { ERROR_CODE } from '../constants/error.constants.js';

export const notFoundHandler: RequestHandler = (_req, _res, next) => {
  next(
    new AppError(
      'The requested endpoint does not exist',
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODE.ROUTE_NOT_FOUND,
    ),
  );
};
