import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const sessionSchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'Owner',
      required: true,
      immutable: true,
    },

    refreshTokenHash: {
      type: String,
      required: true,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    lastUsedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    revocationReason: {
      type: String,
      enum: ['logout', 'token_reuse', 'password_changed', 'account_disabled', 'manual'],
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'auth_sessions',
    versionKey: false,
    strict: 'throw',
  },
);

sessionSchema.index({ ownerId: 1, revokedAt: 1 }, { name: 'owner_active_sessions' });

sessionSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    name: 'session_expiration_ttl',
  },
);

export type AuthSession = InferSchemaType<typeof sessionSchema>;

export type AuthSessionDocument = HydratedDocument<AuthSession>;

export const AuthSessionModel = model<AuthSession>('AuthSession', sessionSchema);
