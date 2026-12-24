import {
  CURRENCY,
  PAYMENT_STATUS,
  RESOURCE_TYPE,
  RESOURCE_LIMITS,
  WALK_IN_LIMITS,
  WALK_IN_STATUS,
} from '@goodshotclub/shared';

import { Schema, model } from 'mongoose';

import type { HydratedDocument, InferSchemaType } from 'mongoose';

const customerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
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
      maxlength: 254,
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
    },

    code: {
      type: String,
      required: true,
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

const walkInSchema = new Schema(
  {
    reference: {
      type: String,
      required: true,
      immutable: true,
      trim: true,
      uppercase: true,
      maxlength: WALK_IN_LIMITS.REFERENCE_MAX_LENGTH,
    },

    resource: {
      type: resourceSnapshotSchema,
      required: true,
      immutable: true,
    },

    customer: {
      type: customerSchema,
      default: null,
    },

    status: {
      type: String,
      enum: Object.values(WALK_IN_STATUS),
      default: WALK_IN_STATUS.ONGOING,
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.UNPAID,
      required: true,
    },

    startAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    plannedEndAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    plannedDurationMinutes: {
      type: Number,
      required: true,
      immutable: true,
      min: WALK_IN_LIMITS.MIN_DURATION_MINUTES,
      max: WALK_IN_LIMITS.MAX_DURATION_MINUTES,

      validate: (value: number) => Number.isSafeInteger(value) && value % 60 === 0,
    },

    actualDurationMinutes: {
      type: Number,
      default: null,
      min: 1,

      validate: {
        validator: (value: number | null) =>
          value === null || (Number.isSafeInteger(value) && value >= 1),

        message: 'Actual duration must be a positive integer or null',
      },
    },

    billableDurationMinutes: {
      type: Number,
      default: null,
      min: 60,

      validate: {
        validator: (value: number | null) =>
          value === null || (Number.isSafeInteger(value) && value >= 60 && value % 60 === 0),

        message: 'Billable duration must be a positive multiple of 60 or null',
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
      maxlength: WALK_IN_LIMITS.NOTES_MAX_LENGTH,
    },
  },
  {
    collection: 'walk_ins',
    timestamps: true,
    strict: 'throw',
    optimisticConcurrency: true,
  },
);

walkInSchema.pre('validate', function () {
  if (!this.startAt || !this.plannedEndAt || !this.pricing) {
    return;
  }
  const plannedDuration = (this.plannedEndAt.getTime() - this.startAt.getTime()) / 60000;

  if (plannedDuration !== this.plannedDurationMinutes) {
    this.invalidate('plannedEndAt', 'Invalid planned session interval');
  }

  let billingMinutes = this.plannedDurationMinutes;

  if (this.status === WALK_IN_STATUS.ONGOING) {
    if (
      this.completedAt ||
      this.actualDurationMinutes !== null ||
      this.billableDurationMinutes !== null
    ) {
      this.invalidate('status', 'Ongoing session cannot contain completion data');
    }
  }

  if (this.status === WALK_IN_STATUS.COMPLETED) {
    if (!this.completedAt || !this.actualDurationMinutes || !this.billableDurationMinutes) {
      this.invalidate('completedAt', 'Completed session requires billing data');
    } else {
      const elapsedMs = this.completedAt.getTime() - this.startAt.getTime();

      const expectedActualMinutes = Math.max(1, Math.ceil(elapsedMs / 60000));

      const expectedBillableMinutes = Math.ceil(expectedActualMinutes / 60) * 60;

      if (
        elapsedMs < 0 ||
        this.actualDurationMinutes !== expectedActualMinutes ||
        this.billableDurationMinutes !== expectedBillableMinutes
      ) {
        this.invalidate('actualDurationMinutes', 'Invalid completed session duration');
      }

      billingMinutes = this.billableDurationMinutes;
    }
  }

  const expectedSubtotal = this.pricing.hourlyRatePaise * (billingMinutes / 60);

  if (this.pricing.subtotalPaise !== expectedSubtotal) {
    this.invalidate('pricing.subtotalPaise', 'Invalid session subtotal');
  }

  if (
    this.pricing.discountPaise > this.pricing.subtotalPaise ||
    this.pricing.totalPaise !== this.pricing.subtotalPaise - this.pricing.discountPaise
  ) {
    this.invalidate('pricing.totalPaise', 'Invalid session total');
  }
});

walkInSchema.index(
  { reference: 1 },
  {
    unique: true,
    name: 'walk_in_reference_unique',
  },
);

walkInSchema.index(
  {
    'resource.resourceId': 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      status: WALK_IN_STATUS.ONGOING,
    },

    name: 'walk_in_active_resource_unique',
  },
);

walkInSchema.index({ status: 1, startAt: -1 }, { name: 'walk_in_status_start' });

walkInSchema.index({ 'customer.phone': 1, createdAt: -1 }, { name: 'walk_in_customer_history' });

walkInSchema.index({ createdAt: -1, _id: -1 }, { name: 'walk_in_created_order' });

export type WalkInEntity = InferSchemaType<typeof walkInSchema>;

export type WalkInDocument = HydratedDocument<WalkInEntity>;

export const WalkInModel = model('WalkIn', walkInSchema);
