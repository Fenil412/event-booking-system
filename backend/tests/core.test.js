import { jest } from '@jest/globals';
import { loadEnv } from '../src/config/env.js';
import ApiError from '../src/utils/ApiError.js';
import ApiResponse from '../src/utils/ApiResponse.js';
import asyncHandler from '../src/utils/asyncHandler.js';

const validTestEnv = {
  NODE_ENV: 'test',
  PORT: '4000',
  SERVICE_NAME: 'event-booking-api',
  TRUST_PROXY: '1',
  LOG_LEVEL: 'silent',
  REQUEST_BODY_LIMIT: '10kb',
  SHUTDOWN_TIMEOUT_MS: '10000',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/event_booking_dev',
  DIRECT_URL: 'postgresql://postgres:postgres@localhost:5432/event_booking_dev',
  TEST_DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/event_booking_test',
  DB_POOL_MAX: '10',
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  SUPABASE_SERVICE_ROLE_KEY: '',
  JWT_ACCESS_SECRET: 'test-access-secret-key-at-least-32-characters',
  JWT_REFRESH_SECRET: 'test-refresh-secret-key-at-least-32-characters',
  JWT_ACCESS_EXPIRES_IN: '15m',
  JWT_REFRESH_EXPIRES_IN: '7d',
  CORS_ORIGIN: 'http://localhost:5173, https://app.example.com',
  COOKIE_SECURE: 'false',
  COOKIE_SAME_SITE: 'lax',
  CSRF_COOKIE_NAME: 'csrfToken',
  RATE_LIMIT_WINDOW_MS: '60000',
  RATE_LIMIT_MAX_REQUESTS: '100',
  AUTH_RATE_LIMIT_WINDOW_MS: '60000',
  AUTH_RATE_LIMIT_MAX_REQUESTS: '5',
  SEED_SUPER_ADMIN_NAME: 'Super Admin',
  SEED_SUPER_ADMIN_EMAIL: 'superadmin@eventbooking.local',
  SEED_SUPER_ADMIN_PASSWORD: 'ChangeMe!StrongPassword123',
};

describe('Phase 1: Config & Utility Modules', () => {
  describe('loadEnv', () => {
    it('loads and parses all required variables strictly from env', () => {
      const config = loadEnv(validTestEnv);

      expect(config.PORT).toBe(4000);
      expect(config.isTest).toBe(true);
      expect(config.cookieSecure).toBe(false);
      expect(config.allowedOrigins).toEqual([
        'http://localhost:5173',
        'https://app.example.com',
      ]);
    });

    it('throws when required environment variables are missing', () => {
      expect(() => loadEnv({ NODE_ENV: 'test' })).toThrow(
        /Invalid environment configuration/
      );
    });

    it('allows production config without TEST_DATABASE_URL or SUPABASE_* while requiring TEST_DATABASE_URL in test mode', () => {
      const {
        TEST_DATABASE_URL: _t,
        DIRECT_URL: _d,
        SUPABASE_URL: _su,
        SUPABASE_ANON_KEY: _sa,
        SUPABASE_SERVICE_ROLE_KEY: _ss,
        ...prodBase
      } = validTestEnv;

      const prodConfig = loadEnv({
        ...prodBase,
        NODE_ENV: 'production',
        COOKIE_SECURE: 'true',
      });
      expect(prodConfig.isProduction).toBe(true);
      expect(prodConfig.TEST_DATABASE_URL).toBe('');

      expect(() =>
        loadEnv({
          ...prodBase,
          NODE_ENV: 'test',
        })
      ).toThrow(/TEST_DATABASE_URL is required when NODE_ENV is test/);
    });

    it('throws when JWT_ACCESS_SECRET is shorter than 32 characters', () => {
      expect(() =>
        loadEnv({
          ...validTestEnv,
          JWT_ACCESS_SECRET: 'too-short',
        })
      ).toThrow(/Invalid environment configuration/);
    });

    it('rejects identical access/refresh secrets and insecure production or SameSite=none cookies', () => {
      expect(() =>
        loadEnv({
          ...validTestEnv,
          JWT_REFRESH_SECRET: validTestEnv.JWT_ACCESS_SECRET,
        })
      ).toThrow(/must be distinct/);

      expect(() =>
        loadEnv({
          ...validTestEnv,
          COOKIE_SAME_SITE: 'none',
          COOKIE_SECURE: 'false',
        })
      ).toThrow(/COOKIE_SECURE must be true/);

      expect(() =>
        loadEnv({
          ...validTestEnv,
          NODE_ENV: 'production',
          COOKIE_SECURE: 'false',
        })
      ).toThrow(/COOKIE_SECURE must be true in production/);
    });
  });

  describe('ApiError & ApiResponse', () => {
    it('constructs ApiError with operational metadata', () => {
      const err = new ApiError(422, 'Validation failed', [
        { field: 'email', message: 'Invalid email' },
      ]);

      expect(err).toBeInstanceOf(Error);
      expect(err.statusCode).toBe(422);
      expect(err.success).toBe(false);
      expect(err.isOperational).toBe(true);
      expect(err.errors).toHaveLength(1);
    });

    it('serializes ApiResponse cleanly', () => {
      const res = new ApiResponse(201, 'Created', { id: '123' });

      expect(res.toJSON()).toEqual({
        success: true,
        message: 'Created',
        data: { id: '123' },
      });
    });
  });

  describe('asyncHandler', () => {
    it('forwards rejected promises to next()', async () => {
      const boom = new Error('Boom');
      const next = jest.fn();
      const handler = asyncHandler(async () => {
        throw boom;
      });

      await handler({}, {}, next);
      expect(next).toHaveBeenCalledWith(boom);
    });
  });
});
