import { Error as MongooseError } from 'mongoose';

import { ConflictError } from '../errors/http.errors.js';

export function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

export function rethrowConcurrentUpdate(error: unknown): never {
  if (error instanceof MongooseError.VersionError) {
    throw new ConflictError(
      'The record was modified by another request. Please reload and try again.',
    );
  }

  throw error;
}
