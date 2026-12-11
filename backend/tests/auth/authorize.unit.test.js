import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { z } from 'zod';
import authorize from '../../src/middlewares/authorize.js';
import csrfProtection from '../../src/middlewares/csrf.js';
import errorHandler from '../../src/middlewares/errorHandler.js';
import { createRateLimiter } from '../../src/middlewares/rateLimiter.js';
import validate from '../../src/middlewares/validate.js';
import env from '../../src/config/env.js';

describe('Phase 3 (Unit): Authorize, CSRF & Validate Middlewares', () => {
  function createTestApp() {
    const testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());

    testApp.use((req, _res, next) => {
      const roleHeader = req.get('x-test-role');
      if (roleHeader) {
        req.user = { id: 'u1', role: roleHeader, isActive: true };
      }
      next();
    });

    testApp.get('/admin-only', authorize('ADMIN', 'SUPER_ADMIN'), (_req, res) => {
      res.status(200).json({ ok: true });
    });

    testApp.get('/super-only', authorize('SUPER_ADMIN'), (_req, res) => {
      res.status(200).json({ ok: true });
    });

    testApp.post('/protected-mutation', csrfProtection, (_req, res) => {
      res.status(200).json({ ok: true });
    });

    testApp.post(
      '/validated',
      validate({
        body: z.object({ count: z.number().int().positive() }).strict(),
      }),
      (req, res) => {
        res.status(200).json(req.validated.body);
      }
    );

    testApp.use(errorHandler);
    return testApp;
  }

  it('enforces RBAC role restrictions cleanly', async () => {
    const testApp = createTestApp();

    const userAdminRes = await request(testApp)
      .get('/admin-only')
      .set('x-test-role', 'USER');
    expect(userAdminRes.status).toBe(403);

    const adminSuperRes = await request(testApp)
      .get('/super-only')
      .set('x-test-role', 'ADMIN');
    expect(adminSuperRes.status).toBe(403);

    const superRes = await request(testApp)
      .get('/super-only')
      .set('x-test-role', 'SUPER_ADMIN');
    expect(superRes.status).toBe(200);
  });

  it('blocks state-changing requests with auth cookies when CSRF header is missing or mismatched', async () => {
    const testApp = createTestApp();

    const missingHeader = await request(testApp)
      .post('/protected-mutation')
      .set('Cookie', ['accessToken=abc', `${env.CSRF_COOKIE_NAME}=secret-csrf`]);
    expect(missingHeader.status).toBe(403);

    const mismatchHeader = await request(testApp)
      .post('/protected-mutation')
      .set('Cookie', ['accessToken=abc', `${env.CSRF_COOKIE_NAME}=secret-csrf`])
      .set('X-CSRF-Token', 'wrong-csrf');
    expect(mismatchHeader.status).toBe(403);

    const validCsrf = await request(testApp)
      .post('/protected-mutation')
      .set('Cookie', ['accessToken=abc', `${env.CSRF_COOKIE_NAME}=secret-csrf`])
      .set('X-CSRF-Token', 'secret-csrf');
    expect(validCsrf.status).toBe(200);
  });

  it('returns 422 when Zod validation fails on strict schemas', async () => {
    const testApp = createTestApp();

    const res = await request(testApp)
      .post('/validated')
      .send({ count: -1, extra: 'blocked' });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('enforces rate limiting and returns 429 JSON error when threshold is exceeded', async () => {
    const previousFlag = process.env.ENABLE_RATE_LIMIT_IN_TEST;
    process.env.ENABLE_RATE_LIMIT_IN_TEST = 'true';

    try {
      const limitedApp = express();
      limitedApp.use(
        '/limited',
        createRateLimiter({
          windowMs: 60000,
          max: 2,
          message: 'Too many test requests',
        }),
        (_req, res) => res.status(200).json({ ok: true })
      );

      expect((await request(limitedApp).get('/limited')).status).toBe(200);
      expect((await request(limitedApp).get('/limited')).status).toBe(200);

      const blocked = await request(limitedApp).get('/limited');
      expect(blocked.status).toBe(429);
      expect(blocked.body).toEqual({
        success: false,
        message: 'Too many test requests',
        errors: [],
      });
    } finally {
      if (previousFlag === undefined) {
        delete process.env.ENABLE_RATE_LIMIT_IN_TEST;
      } else {
        process.env.ENABLE_RATE_LIMIT_IN_TEST = previousFlag;
      }
    }
  });
});
