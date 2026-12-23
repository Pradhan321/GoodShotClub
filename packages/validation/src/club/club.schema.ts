import { CLUB_DEFAULTS, CLUB_LIMITS, DAYS_OF_WEEK, DAY_OF_WEEK } from '@goodshotclub/shared';
import { z } from 'zod';

export const dayOfWeekSchema = z.enum(DAY_OF_WEEK);

export const operatingTimeSchema = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Time must use HH:mm format');

export const operatingDaySchema = z
  .strictObject({
    day: dayOfWeekSchema,
    isOpen: z.boolean(),
    openingTime: operatingTimeSchema,
    closingTime: operatingTimeSchema,
  })
  .superRefine((value, context) => {
    if (!value.isOpen) {
      return;
    }

    if (value.openingTime >= value.closingTime) {
      context.addIssue({
        code: 'custom',
        path: ['closingTime'],
        message: 'Closing time must be after opening time',
      });
    }

    if (!value.openingTime.endsWith(':00') || !value.closingTime.endsWith(':00')) {
      context.addIssue({
        code: 'custom',
        path: ['openingTime'],
        message: 'Operating hours must align with hourly slots',
      });
    }
  });

export const operatingHoursSchema = z
  .array(operatingDaySchema)
  .length(DAYS_OF_WEEK.length)
  .superRefine((hours, context) => {
    const uniqueDays = new Set(hours.map((item) => item.day));

    if (uniqueDays.size !== DAYS_OF_WEEK.length) {
      context.addIssue({
        code: 'custom',
        message: 'Each day of the week must appear exactly once',
      });
    }
  });

export const bookingPolicySchema = z.strictObject({
  minBookingDurationMinutes: z.literal(CLUB_DEFAULTS.MIN_BOOKING_DURATION_MINUTES),

  slotIntervalMinutes: z.literal(CLUB_DEFAULTS.BOOKING_SLOT_INTERVAL_MINUTES),

  advanceBookingDays: z.number().int().min(0).max(CLUB_LIMITS.MAX_ADVANCE_BOOKING_DAYS),

  pendingBookingExpirationMinutes: z
    .number()
    .int()
    .min(CLUB_LIMITS.MIN_PENDING_EXPIRATION_MINUTES)
    .max(CLUB_LIMITS.MAX_PENDING_EXPIRATION_MINUTES),

  onlineBookingEnabled: z.boolean(),

  offlineBookingEnabled: z.boolean(),
});

export const updateClubSettingsSchema = z
  .strictObject({
    clubName: z.string().trim().min(2).max(100).optional(),

    operatingHours: operatingHoursSchema.optional(),

    bookingPolicy: bookingPolicySchema.partial().optional(),
  })
  .refine(
    (input) =>
      input.clubName !== undefined ||
      input.operatingHours !== undefined ||
      (input.bookingPolicy !== undefined && Object.keys(input.bookingPolicy).length > 0),
    {
      message: 'At least one club setting must be provided',
    },
  );

export type UpdateClubSettingsInput = z.infer<typeof updateClubSettingsSchema>;
