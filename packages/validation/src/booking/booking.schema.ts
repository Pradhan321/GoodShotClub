import { BOOKING_LIMITS, BOOKING_STATUS, BOOKING_SOURCE } from '@goodshotclub/shared';

import { z } from 'zod';

import { resourceIdSchema } from '../resource/resource.schema.js';

export const bookingIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid booking ID');

export const bookingStatusSchema = z.enum(BOOKING_STATUS);

export const bookingSourceSchema = z.enum(BOOKING_SOURCE);

export const bookingDateSchema = z.iso.date();

export const bookingTimeSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):00$/, 'Booking time must use an hourly boundary in HH:mm format');

export const bookingDurationSchema = z
  .number()
  .int()
  .min(60)
  .max(BOOKING_LIMITS.MAX_DURATION_MINUTES)
  .multipleOf(60);

export const customerPhoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+91)?[6-9]\d{9}$/, 'Enter a valid Indian mobile number')
  .transform((phone) => (phone.startsWith('+91') ? phone : `+91${phone}`));

export const bookingCustomerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(BOOKING_LIMITS.CUSTOMER_NAME_MIN_LENGTH)
    .max(BOOKING_LIMITS.CUSTOMER_NAME_MAX_LENGTH),

  phone: customerPhoneSchema,

  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(BOOKING_LIMITS.CUSTOMER_EMAIL_MAX_LENGTH)
    .pipe(z.email())
    .optional(),
});

export const createBookingSchema = z.strictObject({
  resourceId: resourceIdSchema,

  date: bookingDateSchema,

  startTime: bookingTimeSchema,

  durationMinutes: bookingDurationSchema,

  customer: bookingCustomerSchema,

  notes: z.string().trim().max(BOOKING_LIMITS.NOTES_MAX_LENGTH).default(''),
});

export const availabilityQuerySchema = z.strictObject({
  resourceId: resourceIdSchema,
  date: bookingDateSchema,
});

export const bookingListQuerySchema = z.strictObject({
  status: bookingStatusSchema.optional(),

  source: bookingSourceSchema.optional(),

  resourceId: resourceIdSchema.optional(),

  date: bookingDateSchema.optional(),

  page: z.coerce.number().int().min(1).max(100000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;

export type BookingListQuery = z.infer<typeof bookingListQuerySchema>;
