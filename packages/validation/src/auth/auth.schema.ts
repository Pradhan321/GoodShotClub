import { z } from 'zod';
import { PASSWORD_POLICY } from '@goodshotclub/shared';

export const emailSchema = z.string().trim().max(254).toLowerCase().pipe(z.email());

export const passwordSchema = z
  .string()
  .min(PASSWORD_POLICY.MIN_LENGTH, 'Password must contain at least 12 characters')
  .max(PASSWORD_POLICY.MAX_LENGTH, 'Password must not exceed 128 characters');

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1, 'Password is required').max(PASSWORD_POLICY.MAX_LENGTH),
});

export const createOwnerSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;

export type CreateOwnerInput = z.infer<typeof createOwnerSchema>;
