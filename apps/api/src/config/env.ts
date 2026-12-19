import dotenv from 'dotenv';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const envPath = fileURLToPath(new URL('../../../../.env', import.meta.url));

const dotenvResult = dotenv.config({
  path: envPath,
  override: false,
  quiet: true,
});

if (dotenvResult.error) {
  const error = dotenvResult.error as NodeJS.ErrnoException;

  if (error.code !== 'ENOENT') {
    throw new Error('Unable to load environment configuration.');
  }
}

const httpUrlSchema = z.url({
  protocol: /^https?$/,
});

const mongodbUriSchema = z
  .string()
  .trim()
  .min(1)
  .refine((value) => /^mongodb(?:\+srv)?:\/\/\S+$/.test(value), 'Invalid MongoDB connection URI');

const redisUrlSchema = z.url({
  protocol: /^rediss?$/,
});

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  APP_TIMEZONE: z
    .string()
    .min(1)
    .refine((value) => {
      try {
        new Intl.DateTimeFormat('en-US', {
          timeZone: value,
        });

        return true;
      } catch {
        return false;
      }
    }, 'Invalid timezone')
    .default('Asia/Kolkata'),

  WEB_URL: httpUrlSchema,
  ADMIN_URL: httpUrlSchema,
  API_URL: httpUrlSchema,

  MONGODB_URI: mongodbUriSchema,
  REDIS_URL: redisUrlSchema,

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  const invalidFields = result.error.issues.map((issue) => issue.path.join('.')).join(', ');

  throw new Error(`Invalid environment configuration: ${invalidFields}`);
}

export const env = Object.freeze(result.data);

export type Environment = z.infer<typeof environmentSchema>;
