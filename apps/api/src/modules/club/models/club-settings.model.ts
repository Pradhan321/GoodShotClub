import { CLUB_DEFAULTS, CLUB_LIMITS, DAYS_OF_WEEK } from '@goodshotclub/shared';
import {
  bookingPolicySchema as bookingPolicyValidationSchema,
  operatingHoursSchema as operatingHoursValidationSchema,
} from '@goodshotclub/validation';
import { model, Schema } from 'mongoose';
import type { HydratedDocument, InferSchemaType } from 'mongoose';

import { CLUB_SETTINGS_KEY } from '../../../constants/club.constants.js';

const operatingDaySchema = new Schema(
  {
    day: {
      type: String,
      enum: DAYS_OF_WEEK,
      required: true,
    },

    isOpen: {
      type: Boolean,
      required: true,
      default: true,
    },

    openingTime: {
      type: String,
      required: true,
      default: CLUB_DEFAULTS.OPENING_TIME,
      match: /^(?:[01]\d|2[0-3]):[0-5]\d$/,
    },

    closingTime: {
      type: String,
      required: true,
      default: CLUB_DEFAULTS.CLOSING_TIME,
      match: /^(?:[01]\d|2[0-3]):[0-5]\d$/,
    },
  },
  {
    _id: false,
    strict: 'throw',
  },
);

const bookingPolicySchema = new Schema(
  {
    minBookingDurationMinutes: {
      type: Number,
      required: true,
      enum: [CLUB_DEFAULTS.MIN_BOOKING_DURATION_MINUTES],
      default: CLUB_DEFAULTS.MIN_BOOKING_DURATION_MINUTES,
    },

    slotIntervalMinutes: {
      type: Number,
      required: true,
      enum: [CLUB_DEFAULTS.BOOKING_SLOT_INTERVAL_MINUTES],
      default: CLUB_DEFAULTS.BOOKING_SLOT_INTERVAL_MINUTES,
    },

    advanceBookingDays: {
      type: Number,
      required: true,
      min: 0,
      max: CLUB_LIMITS.MAX_ADVANCE_BOOKING_DAYS,
      default: CLUB_DEFAULTS.ADVANCE_BOOKING_DAYS,
      validate: Number.isInteger,
    },

    pendingBookingExpirationMinutes: {
      type: Number,
      required: true,
      min: CLUB_LIMITS.MIN_PENDING_EXPIRATION_MINUTES,
      max: CLUB_LIMITS.MAX_PENDING_EXPIRATION_MINUTES,
      default: CLUB_DEFAULTS.PENDING_BOOKING_EXPIRATION_MINUTES,
      validate: Number.isInteger,
    },

    onlineBookingEnabled: {
      type: Boolean,
      required: true,
      default: CLUB_DEFAULTS.ONLINE_BOOKING_ENABLED,
    },

    offlineBookingEnabled: {
      type: Boolean,
      required: true,
      default: CLUB_DEFAULTS.OFFLINE_BOOKING_ENABLED,
    },
  },
  {
    _id: false,
    strict: 'throw',
  },
);

const clubSettingsSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      enum: [CLUB_SETTINGS_KEY],
      default: CLUB_SETTINGS_KEY,
      immutable: true,
    },

    clubName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
      default: CLUB_DEFAULTS.NAME,
    },

    timezone: {
      type: String,
      required: true,
      enum: [CLUB_DEFAULTS.TIMEZONE],
      default: CLUB_DEFAULTS.TIMEZONE,
      immutable: true,
    },

    operatingHours: {
      type: [operatingDaySchema],
      required: true,
      default: () =>
        DAYS_OF_WEEK.map((day) => ({
          day,
          isOpen: true,
          openingTime: CLUB_DEFAULTS.OPENING_TIME,
          closingTime: CLUB_DEFAULTS.CLOSING_TIME,
        })),
    },

    bookingPolicy: {
      type: bookingPolicySchema,
      required: true,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    collection: 'club_settings',
    strict: 'throw',
    optimisticConcurrency: true,
  },
);

clubSettingsSchema.pre('validate', function () {
  const operatingHoursResult = operatingHoursValidationSchema.safeParse(
    this.operatingHours.map((item) => item.toObject()),
  );

  if (!operatingHoursResult.success) {
    this.invalidate('operatingHours', 'Invalid weekly operating hours configuration');
  }

  const bookingPolicy = this.bookingPolicy;

  const bookingPolicyResult = bookingPolicyValidationSchema.safeParse(
    bookingPolicy
      ? {
          minBookingDurationMinutes: bookingPolicy.minBookingDurationMinutes,
          slotIntervalMinutes: bookingPolicy.slotIntervalMinutes,
          advanceBookingDays: bookingPolicy.advanceBookingDays,
          pendingBookingExpirationMinutes: bookingPolicy.pendingBookingExpirationMinutes,
          onlineBookingEnabled: bookingPolicy.onlineBookingEnabled,
          offlineBookingEnabled: bookingPolicy.offlineBookingEnabled,
        }
      : undefined,
  );

  if (!bookingPolicyResult.success) {
    this.invalidate('bookingPolicy', 'Invalid booking policy configuration');
  }
});

clubSettingsSchema.index(
  { key: 1 },
  {
    unique: true,
    name: 'club_settings_key_unique',
  },
);

export type ClubSettingsEntity = InferSchemaType<typeof clubSettingsSchema>;

export type ClubSettingsDocument = HydratedDocument<ClubSettingsEntity>;

export const ClubSettingsModel = model<ClubSettingsEntity>('ClubSettings', clubSettingsSchema);
