import { CURRENCY, RESOURCE_LIMITS, RESOURCE_STATUS, RESOURCE_TYPE } from '@goodshotclub/shared';
import { model, Schema } from 'mongoose';
import type { HydratedDocument, InferSchemaType } from 'mongoose';

const resourcePricingSchema = new Schema(
  {
    hourlyRatePaise: {
      type: Number,
      default: null,
      min: 1,
      max: RESOURCE_LIMITS.MAX_HOURLY_RATE_PAISE,
      validate: {
        validator: (value: number | null) => value === null || Number.isInteger(value),
        message: 'Hourly rate must be an integer in paise',
      },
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

const resourceBookingOptionsSchema = new Schema(
  {
    onlineBookingEnabled: {
      type: Boolean,
      required: true,
      default: true,
    },

    offlineBookingEnabled: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    _id: false,
    strict: 'throw',
  },
);

const resourceSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: RESOURCE_LIMITS.NAME_MIN_LENGTH,
      maxlength: RESOURCE_LIMITS.NAME_MAX_LENGTH,
    },

    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      immutable: true,
      minlength: RESOURCE_LIMITS.CODE_MIN_LENGTH,
      maxlength: RESOURCE_LIMITS.CODE_MAX_LENGTH,
      match: /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/,
    },

    type: {
      type: String,
      enum: Object.values(RESOURCE_TYPE),
      required: true,
      immutable: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: RESOURCE_LIMITS.DESCRIPTION_MAX_LENGTH,
      default: '',
    },

    status: {
      type: String,
      enum: Object.values(RESOURCE_STATUS),
      required: true,
      default: RESOURCE_STATUS.INACTIVE,
    },

    pricing: {
      type: resourcePricingSchema,
      required: true,
      default: () => ({}),
    },

    bookingOptions: {
      type: resourceBookingOptionsSchema,
      required: true,
      default: () => ({}),
    },

    displayOrder: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: RESOURCE_LIMITS.MAX_DISPLAY_ORDER,
      validate: {
        validator: Number.isInteger,
        message: 'Display order must be an integer',
      },
    },

    archivedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'resources',
    strict: 'throw',
    optimisticConcurrency: true,
  },
);

resourceSchema.pre('validate', function () {
  if (
    this.status === RESOURCE_STATUS.ACTIVE &&
    (this.pricing?.hourlyRatePaise === null || this.pricing?.hourlyRatePaise === undefined)
  ) {
    this.invalidate('pricing.hourlyRatePaise', 'Active resources require hourly pricing');
  }

  if (this.status === RESOURCE_STATUS.ARCHIVED && !this.archivedAt) {
    this.invalidate('archivedAt', 'Archived resources require an archival timestamp');
  }

  if (this.status !== RESOURCE_STATUS.ARCHIVED && this.archivedAt) {
    this.invalidate('archivedAt', 'Non-archived resources cannot have an archival timestamp');
  }
});

resourceSchema.index(
  { code: 1 },
  {
    unique: true,
    name: 'resource_code_unique',
  },
);

resourceSchema.index(
  { status: 1, displayOrder: 1, _id: 1 },
  {
    name: 'resource_status_display_order',
  },
);

resourceSchema.index(
  { type: 1, status: 1, displayOrder: 1, _id: 1 },
  {
    name: 'resource_type_status_display_order',
  },
);

export type ResourceEntity = InferSchemaType<typeof resourceSchema>;

export type ResourceDocument = HydratedDocument<ResourceEntity>;

export const ResourceModel = model<ResourceEntity>('Resource', resourceSchema);
