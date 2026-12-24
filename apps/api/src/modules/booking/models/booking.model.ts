import {
  BOOKING_LIMITS,
  BOOKING_SOURCE,
  BOOKING_STATUS,
  CURRENCY,
  PAYMENT_STATUS,
  RESOURCE_LIMITS,
  RESOURCE_TYPE,
} from '@goodshotclub/shared';

import { Schema, model } from 'mongoose';

import type { HydratedDocument, InferSchemaType } from 'mongoose';

const customerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: BOOKING_LIMITS.CUSTOMER_NAME_MIN_LENGTH,
      maxlength: BOOKING_LIMITS.CUSTOMER_NAME_MAX_LENGTH,
    },

    phone: {
      type: String,
      required: true,
      match: /^\+91[6-9]\d{9}$/,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: BOOKING_LIMITS.CUSTOMER_EMAIL_MAX_LENGTH,
    },
  },
  {
    _id: false,
    strict: 'throw',
  },
);

const resourceSnapshotSchema = new Schema(
  {
    resourceId: {
      type: Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
    },

    name: {
      type: String,
      required: true,
      maxlength: RESOURCE_LIMITS.NAME_MAX_LENGTH,
    },

    code: {
      type: String,
      required: true,
      maxlength: RESOURCE_LIMITS.CODE_MAX_LENGTH,
    },

    type: {
      type: String,
      enum: Object.values(RESOURCE_TYPE),
      required: true,
    },
  },
  {
    _id: false,
    strict: 'throw',
  },
);

const pricingSchema = new Schema(
  {
    hourlyRatePaise: {
      type: Number,
      required: true,
      min: 1,
      max: RESOURCE_LIMITS.MAX_HOURLY_RATE_PAISE,
      validate: Number.isSafeInteger,
    },

    subtotalPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    discountPaise: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    totalPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    currency: {
      type: String,
      enum: Object.values(CURRENCY),
      default: CURRENCY.INR,
      required: true,
    },
  },
  {
    _id: false,
    strict: 'throw',
  },
);

const bookingSchema = new Schema(
  {
    reference: {
      type: String,
      required: true,
      immutable: true,
      trim: true,
      uppercase: true,
      maxlength: BOOKING_LIMITS.BOOKING_REFERENCE_MAX_LENGTH,
    },

    resource: {
      type: resourceSnapshotSchema,
      required: true,
      immutable: true,
    },

    customer: {
      type: customerSchema,
      required: true,
    },

    source: {
      type: String,
      enum: Object.values(BOOKING_SOURCE),
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      required: true,
      default: BOOKING_STATUS.PENDING,
    },

    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      required: true,
      default: PAYMENT_STATUS.UNPAID,
    },

    startAt: {
      type: Date,
      required: true,
    },

    endAt: {
      type: Date,
      required: true,
    },

    durationMinutes: {
      type: Number,
      required: true,
      min: 60,
      max: BOOKING_LIMITS.MAX_DURATION_MINUTES,
      validate: {
        validator: (value: number) => Number.isInteger(value) && value % 60 === 0,
        message: 'Duration must use hourly intervals',
      },
    },

    pricing: {
      type: pricingSchema,
      required: true,
    },

    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: BOOKING_LIMITS.NOTES_MAX_LENGTH,
    },

    pendingExpiresAt: {
      type: Date,
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    expiredAt: {
      type: Date,
      default: null,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    noShowAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },

    noShowReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
  },
  {
    collection: 'bookings',
    timestamps: true,
    strict: 'throw',
    optimisticConcurrency: true,
  },
);

bookingSchema.pre('validate', function () {
  if (this.startAt && this.endAt) {
    const duration = (this.endAt.getTime() - this.startAt.getTime()) / 60_000;

    if (duration <= 0) {
      this.invalidate('endAt', 'Booking end must be after booking start');
    }

    if (duration !== this.durationMinutes) {
      this.invalidate('durationMinutes', 'Duration does not match booking interval');
    }
  }

  if (this.pricing) {
    const expectedSubtotal = (this.durationMinutes / 60) * this.pricing.hourlyRatePaise;

    if (this.pricing.subtotalPaise !== expectedSubtotal) {
      this.invalidate('pricing.subtotalPaise', 'Subtotal does not match duration and hourly rate');
    }

    if (this.pricing.discountPaise > this.pricing.subtotalPaise) {
      this.invalidate('pricing.discountPaise', 'Discount cannot exceed subtotal');
    }

    if (this.pricing.totalPaise !== this.pricing.subtotalPaise - this.pricing.discountPaise) {
      this.invalidate('pricing.totalPaise', 'Invalid booking total');
    }
  }

  if (this.status === BOOKING_STATUS.PENDING) {
    if (!this.pendingExpiresAt) {
      this.invalidate('pendingExpiresAt', 'Pending bookings require an expiration time');
    } else if (this.startAt && this.pendingExpiresAt.getTime() > this.startAt.getTime()) {
      this.invalidate('pendingExpiresAt', 'Pending expiration cannot exceed booking start');
    }
  } else if (this.pendingExpiresAt !== null && this.pendingExpiresAt !== undefined) {
    this.invalidate('pendingExpiresAt', 'Only pending bookings may have a pending expiration');
  }
});

bookingSchema.index(
  { reference: 1 },
  {
    unique: true,
    name: 'booking_reference_unique',
  },
);

bookingSchema.index(
  { 'resource.resourceId': 1, startAt: 1 },
  {
    name: 'booking_resource_start',
  },
);

bookingSchema.index(
  { status: 1, startAt: 1 },
  {
    name: 'booking_status_start',
  },
);

bookingSchema.index(
  { status: 1, pendingExpiresAt: 1 },
  {
    name: 'booking_pending_expiration',
  },
);

bookingSchema.index(
  { 'customer.phone': 1, createdAt: -1 },
  {
    name: 'booking_customer_history',
  },
);

bookingSchema.index(
  { createdAt: -1, _id: -1 },
  {
    name: 'booking_created_order',
  },
);

export type BookingEntity = InferSchemaType<typeof bookingSchema>;

export type BookingDocument = HydratedDocument<BookingEntity>;

export const BookingModel = model<BookingEntity>('Booking', bookingSchema);
