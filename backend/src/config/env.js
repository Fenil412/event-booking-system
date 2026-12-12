import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envFilePath = path.resolve(__dirname, '../../.env');

const initialNodeEnv = process.env.NODE_ENV;
dotenv.config({ path: envFilePath, override: true, quiet: true });
if (initialNodeEnv === 'test') {
  process.env.NODE_ENV = 'test';
}

const booleanStringSchema = z
  .union([z.boolean(), z.enum(['true', 'false'])])
  .transform((value) => (typeof value === 'boolean' ? value : value === 'true'));

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().min(1).max(65535),
  SERVICE_NAME: z.string().min(1, 'SERVICE_NAME is required'),
  TRUST_PROXY: z.coerce.number().int().min(0),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']),
  REQUEST_BODY_LIMIT: z.string().min(1, 'REQUEST_BODY_LIMIT is required'),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().positive(),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DIRECT_URL: z.string().optional().default(''),
  TEST_DATABASE_URL: z.string().optional().default(''),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(100),

  SUPABASE_URL: z.union([z.string().url(), z.literal('')]).optional().default(''),
  SUPABASE_ANON_KEY: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),

  JWT_ACCESS_SECRET: z
    .string()
    .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1, 'JWT_ACCESS_EXPIRES_IN is required'),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1, 'JWT_REFRESH_EXPIRES_IN is required'),

  CORS_ORIGIN: z.string().min(1, 'CORS_ORIGIN is required'),
  COOKIE_SECURE: booleanStringSchema,
  COOKIE_SAME_SITE: z.enum(['strict', 'lax', 'none']),
  CSRF_COOKIE_NAME: z.string().min(1, 'CSRF_COOKIE_NAME is required'),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive(),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive(),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive(),
  AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive(),

  SEED_SUPER_ADMIN_NAME: z.string().min(1, 'SEED_SUPER_ADMIN_NAME is required'),
  SEED_SUPER_ADMIN_EMAIL: z.string().email('SEED_SUPER_ADMIN_EMAIL must be a valid email'),
  SEED_SUPER_ADMIN_PASSWORD: z
    .string()
    .min(8, 'SEED_SUPER_ADMIN_PASSWORD must be at least 8 characters'),

  ADMIN_REGISTRATION_KEY: z.string().optional().default(''),
  SUPER_ADMIN_REGISTRATION_KEY: z.string().optional().default(''),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  CLOUDINARY_FOLDER: z.string().trim().min(1).optional().default('incubyte'),
});

function loadEnv(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(
      `Invalid environment configuration (ensure backend/.env is configured): ${issues}`
    );
  }

  const data = parsed.data;

  if (data.NODE_ENV === 'test' && !data.TEST_DATABASE_URL) {
    throw new Error(
      'Invalid environment configuration: TEST_DATABASE_URL is required when NODE_ENV is test'
    );
  }

  if (data.JWT_ACCESS_SECRET === data.JWT_REFRESH_SECRET) {
    throw new Error(
      'Invalid environment configuration: JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct'
    );
  }

  if (data.COOKIE_SAME_SITE === 'none' && !data.COOKIE_SECURE) {
    throw new Error(
      'Invalid environment configuration: COOKIE_SECURE must be true when COOKIE_SAME_SITE is none'
    );
  }

  if (data.NODE_ENV === 'production' && !data.COOKIE_SECURE) {
    throw new Error(
      'Invalid environment configuration: COOKIE_SECURE must be true in production'
    );
  }

  if (data.ADMIN_REGISTRATION_KEY && data.ADMIN_REGISTRATION_KEY.length < 16) {
    throw new Error(
      'Invalid environment configuration: ADMIN_REGISTRATION_KEY must be at least 16 characters'
    );
  }

  if (data.SUPER_ADMIN_REGISTRATION_KEY && data.SUPER_ADMIN_REGISTRATION_KEY.length < 16) {
    throw new Error(
      'Invalid environment configuration: SUPER_ADMIN_REGISTRATION_KEY must be at least 16 characters'
    );
  }

  if (
    data.ADMIN_REGISTRATION_KEY &&
    data.SUPER_ADMIN_REGISTRATION_KEY &&
    data.ADMIN_REGISTRATION_KEY === data.SUPER_ADMIN_REGISTRATION_KEY
  ) {
    throw new Error(
      'Invalid environment configuration: ADMIN_REGISTRATION_KEY and SUPER_ADMIN_REGISTRATION_KEY must be distinct'
    );
  }

  const allowedOrigins = data.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (allowedOrigins.length === 0) {
    throw new Error('Invalid environment configuration: CORS_ORIGIN must include at least one origin');
  }

  return Object.freeze({
    ...data,
    allowedOrigins,
    cookieSecure: data.COOKIE_SECURE,
    isProduction: data.NODE_ENV === 'production',
    isTest: data.NODE_ENV === 'test',
    isDevelopment: data.NODE_ENV === 'development',
  });
}

const env = loadEnv();

export { loadEnv };
export default env;
