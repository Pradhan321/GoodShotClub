import { z } from 'zod';

import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  MAX_PAGINATION_OFFSET,
} from '../constants/pagination.constants.js';

import type { PaginationMeta } from '../types/api-response.types.js';

const positiveIntegerInputSchema = z.union([
  z.number(),
  z
    .string()
    .regex(/^[0-9]+$/)
    .transform(Number),
]);

export const paginationQuerySchema = z
  .object({
    page: positiveIntegerInputSchema
      .pipe(z.number().int().min(1).max(Number.MAX_SAFE_INTEGER))
      .default(DEFAULT_PAGE),

    limit: positiveIntegerInputSchema
      .pipe(z.number().int().min(1).max(MAX_PAGE_LIMIT))
      .default(DEFAULT_PAGE_LIMIT),
  })
  .superRefine(({ page, limit }, context) => {
    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip) || skip > MAX_PAGINATION_OFFSET) {
      context.addIssue({
        code: 'custom',
        path: ['page'],
        message: 'Pagination offset exceeds the allowed limit',
      });
    }
  });

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export function getPagination(query: unknown) {
  const { page, limit } = paginationQuerySchema.parse(query);

  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip,
  };
}

export function createPaginationMeta(
  page: number,
  limit: number,
  totalItems: number,
): PaginationMeta {
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    !Number.isSafeInteger(totalItems) ||
    totalItems < 0
  ) {
    throw new RangeError('Invalid pagination metadata');
  }

  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: totalPages > 0 && page > 1,
  };
}
