import { z } from 'zod';

import { WALK_IN_LIMITS, WALK_IN_STATUS } from '@goodshotclub/shared';

import { bookingIdSchema, bookingCustomerSchema } from '../booking/booking.schema.js';

export const walkInIdSchema = bookingIdSchema;

export const walkInStatusSchema = z.enum(WALK_IN_STATUS);

export const createWalkInSchema = z.strictObject({
  resourceId: bookingIdSchema,

  plannedDurationMinutes: z
    .number()
    .int()
    .min(WALK_IN_LIMITS.MIN_DURATION_MINUTES)
    .max(WALK_IN_LIMITS.MAX_DURATION_MINUTES)
    .multipleOf(WALK_IN_LIMITS.BILLING_INTERVAL_MINUTES),

  customer: bookingCustomerSchema.optional(),

  notes: z.string().trim().max(WALK_IN_LIMITS.NOTES_MAX_LENGTH).default(''),
});

export const completeWalkInSchema = z.strictObject({});

export const walkInListQuerySchema = z.strictObject({
  status: walkInStatusSchema.optional(),

  resourceId: bookingIdSchema.optional(),

  date: z.iso.date().optional(),

  page: z.coerce.number().int().min(1).max(100000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateWalkInInput = z.infer<typeof createWalkInSchema>;

export type CompleteWalkInInput = z.infer<typeof completeWalkInSchema>;

export type WalkInListQuery = z.infer<typeof walkInListQuerySchema>;
