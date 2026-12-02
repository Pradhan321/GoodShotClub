import type { ErrorCode } from '../constants/error.constants.js';

export interface ErrorDetail {
  field: string;
  message: string;
}

export class AppError extends Error {
  public readonly statusCode: number;

  public readonly code: ErrorCode;

  public readonly isOperational: boolean;

  public readonly details: readonly ErrorDetail[] | undefined;

  constructor(
    message: string,
    statusCode: number,
    code: ErrorCode,
    details?: readonly ErrorDetail[],
  ) {
    super(message);

    this.name = new.target.name;

    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    this.details = details;

    Error.captureStackTrace(this, new.target);
  }
}
