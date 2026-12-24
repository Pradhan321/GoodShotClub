import { Schema, model } from 'mongoose';

import type { HydratedDocument, InferSchemaType } from 'mongoose';

const resourceLockSchema = new Schema(
  {
    resourceId: {
      type: Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
      immutable: true,
    },

    version: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },
  },
  {
    collection: 'resource_locks',
    timestamps: true,
    strict: 'throw',
    versionKey: false,
  },
);

resourceLockSchema.index(
  { resourceId: 1 },
  {
    unique: true,
    name: 'resource_lock_unique',
  },
);

export type ResourceLockEntity = InferSchemaType<typeof resourceLockSchema>;

export type ResourceLockDocument = HydratedDocument<ResourceLockEntity>;

export const ResourceLockModel = model<ResourceLockEntity>('ResourceLock', resourceLockSchema);
