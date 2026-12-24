import { RESERVATION_SOURCE, RESERVATION_STATUS } from '@goodshotclub/shared';

import { Schema, model } from 'mongoose';

import type { HydratedDocument, InferSchemaType } from 'mongoose';

const reservationSchema = new Schema(
  {
    resourceId: {
      type: Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
      immutable: true,
    },

    source: {
      type: String,
      enum: Object.values(RESERVATION_SOURCE),
      required: true,
      immutable: true,
    },

    sourceId: {
      type: Schema.Types.ObjectId,
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: Object.values(RESERVATION_STATUS),
      required: true,
    },

    startAt: {
      type: Date,
      required: true,
    },

    endAt: {
      type: Date,
      required: true,
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    releasedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'reservations',
    timestamps: true,
    strict: 'throw',
    optimisticConcurrency: true,
  },
);

reservationSchema.pre('validate', function () {
  if (this.startAt && this.endAt && this.startAt.getTime() >= this.endAt.getTime()) {
    this.invalidate('endAt', 'Reservation end must be after reservation start');
  }

  if (this.status === RESERVATION_STATUS.HELD) {
    if (!this.expiresAt) {
      this.invalidate('expiresAt', 'Held reservations require an expiration time');
    } else if (this.startAt && this.expiresAt.getTime() > this.startAt.getTime()) {
      this.invalidate('expiresAt', 'Reservation expiration cannot exceed start time');
    }
  } else if (this.expiresAt !== null && this.expiresAt !== undefined) {
    this.invalidate('expiresAt', 'Only held reservations may have an expiration time');
  }

  if (this.status === RESERVATION_STATUS.RELEASED && !this.releasedAt) {
    this.invalidate('releasedAt', 'Released reservations require a release timestamp');
  }

  if (
    this.status !== RESERVATION_STATUS.RELEASED &&
    this.releasedAt !== null &&
    this.releasedAt !== undefined
  ) {
    this.invalidate('releasedAt', 'Active reservations cannot have a release timestamp');
  }
});

reservationSchema.index(
  { source: 1, sourceId: 1, resourceId: 1 },
  {
    unique: true,
    name: 'reservation_source_resource_unique',
  },
);

reservationSchema.index(
  {
    resourceId: 1,
    status: 1,
    startAt: 1,
    endAt: 1,
  },
  {
    name: 'reservation_resource_overlap',
  },
);

reservationSchema.index(
  { status: 1, expiresAt: 1 },
  {
    name: 'reservation_hold_expiration',
  },
);

export type ReservationEntity = InferSchemaType<typeof reservationSchema>;

export type ReservationDocument = HydratedDocument<ReservationEntity>;

export const ReservationModel = model<ReservationEntity>('Reservation', reservationSchema);
