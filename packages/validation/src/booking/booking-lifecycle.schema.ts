import { z } from 'zod';

import { BOOKING_ACTION } from '@goodshotclub/shared';

import { bookingIdSchema } from './booking.schema.js';

export const bookingLifecycleParamsSchema = z.strictObject({
  id: bookingIdSchema,
});

export const bookingLifecycleReasonSchema = z
  .string()
  .trim()
  .min(3, 'Reason must contain at least 3 characters')
  .max(500, 'Reason cannot exceed 500 characters');

export const bookingActionSchema = z.enum(BOOKING_ACTION);

export const approveBookingSchema = z.strictObject({});

export const rejectBookingSchema = z.strictObject({
  reason: bookingLifecycleReasonSchema,
});

export const cancelBookingSchema = z.strictObject({
  reason: bookingLifecycleReasonSchema,
});

export const startBookingSchema = z.strictObject({});

export const completeBookingSchema = z.strictObject({});

export const noShowBookingSchema = z.strictObject({
  reason: bookingLifecycleReasonSchema.optional(),
});

export type BookingLifecycleParams = z.infer<typeof bookingLifecycleParamsSchema>;

export type ApproveBookingInput = z.infer<typeof approveBookingSchema>;

export type RejectBookingInput = z.infer<typeof rejectBookingSchema>;

export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;

export type StartBookingInput = z.infer<typeof startBookingSchema>;

export type CompleteBookingInput = z.infer<typeof completeBookingSchema>;

export type NoShowBookingInput = z.infer<typeof noShowBookingSchema>;
