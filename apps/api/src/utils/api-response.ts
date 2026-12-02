import type { Response } from 'express';

import { HTTP_STATUS } from '../constants/http.constants.js';

import type { ErrorCode } from '../constants/error.constants.js';

import type { ErrorDetail } from '../errors/app.error.js';

import type {
  ApiSuccessResponse,
  ApiErrorResponse,
  PaginationMeta,
  ResponseMeta,
} from '../types/api-response.types.js';

interface SuccessOptions {
  statusCode?: number;
  meta?: ResponseMeta;
}

interface ErrorOptions {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: readonly ErrorDetail[];
}

function getRequestId(res: Response): string {
  const requestId = res.getHeader('X-Request-ID');

  return typeof requestId === 'string' ? requestId : 'unknown';
}

export function sendSuccess<T>(
  res: Response,
  message: string,
  data: T,
  options: SuccessOptions = {},
): Response<ApiSuccessResponse<T>> {
  const response: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
    requestId: getRequestId(res),

    ...(options.meta ? { meta: options.meta } : {}),
  };

  return res.status(options.statusCode ?? HTTP_STATUS.OK).json(response);
}

export function sendCreated<T>(
  res: Response,
  message: string,
  data: T,
): Response<ApiSuccessResponse<T>> {
  return sendSuccess(res, message, data, {
    statusCode: HTTP_STATUS.CREATED,
  });
}

export function sendPaginated<T>(
  res: Response,
  message: string,
  data: readonly T[],
  pagination: PaginationMeta,
): Response<ApiSuccessResponse<readonly T[]>> {
  return sendSuccess(res, message, data, {
    meta: {
      pagination,
    },
  });
}

export function sendError(res: Response, options: ErrorOptions): Response<ApiErrorResponse> {
  const response: ApiErrorResponse = {
    success: false,
    message: options.message,

    error: {
      code: options.code,

      ...(options.details ? { details: options.details } : {}),
    },

    requestId: getRequestId(res),
  };

  return res.status(options.statusCode).json(response);
}

export function sendNoContent(res: Response): void {
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
