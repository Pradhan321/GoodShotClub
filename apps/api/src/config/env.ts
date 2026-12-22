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
const jwtSecretSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{128}$/, 'JWT secret must contain 128 hexadecimal characters');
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
  JWT_ACCESS_SECRET: jwtSecretSchema,

  JWT_REFRESH_SECRET: jwtSecretSchema,

  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(900),

  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().min(3600).max(2592000).default(604800),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  const invalidFields = result.error.issues.map((issue) => issue.path.join('.')).join(', ');

  throw new Error(`Invalid environment configuration: ${invalidFields}`);
}

if (result.data.JWT_ACCESS_SECRET.toLowerCase() === result.data.JWT_REFRESH_SECRET.toLowerCase()) {
  throw new Error('Access and refresh token secrets must be different');
}

export const env = Object.freeze(result.data);

export type Environment = z.infer<typeof environmentSchema>;
