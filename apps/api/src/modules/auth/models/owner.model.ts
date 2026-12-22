import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

import { USER_ROLE, ACCOUNT_STATUS } from '@goodshotclub/shared';

const ownerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: Object.values(USER_ROLE),
      default: USER_ROLE.OWNER,
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: Object.values(ACCOUNT_STATUS),
      default: ACCOUNT_STATUS.ACTIVE,
      required: true,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'owners',
    versionKey: false,
    strict: 'throw',
  },
);

ownerSchema.index(
  { email: 1 },
  {
    unique: true,
    name: 'owner_email_unique',
  },
);

export type Owner = InferSchemaType<typeof ownerSchema>;

export type OwnerDocument = HydratedDocument<Owner>;

export const OwnerModel = model<Owner>('Owner', ownerSchema);

ownerSchema.index(
  { role: 1 },
  {
    unique: true,
    name: 'single_owner_unique',
  },
);
