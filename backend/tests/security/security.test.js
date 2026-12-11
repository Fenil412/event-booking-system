import express from 'express';
import { Writable } from 'node:stream';
import pino from 'pino';
import request from 'supertest';
import { ZodError, z } from 'zod';
import app from '../../src/app.js';
import { disconnectDatabase } from '../../src/config/database.js';
import errorHandler from '../../src/middlewares/errorHandler.js';
import sanitizeInput from '../../src/middlewares/sanitize.js';

describe('Phase 9 (Security & Error Handling Hardening)', () => {
  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('Input Sanitization & Prototype Pollution Protection', () => {
    it('strips __proto__, constructor, prototype keys and null bytes recursively', () => {
      const testApp = express();
      testApp.use(express.json());
      testApp.use(sanitizeInput);
      testApp.post('/echo', (req, res) => {
        res.status(200).json({
          body: req.body,
          polluted: {}.isAdmin ?? false,
        });
      });

      const payload = JSON.parse(
        '{"name":"Alice\\u0000","__proto__":{"isAdmin":true},"nested":{"constructor":{"x":1},"ok":"val\\u0000"}}'
      );

      return request(testApp)
        .post('/echo')
        .send(payload)
        .then((res) => {
          expect(res.status).toBe(200);
          expect(res.body.polluted).toBe(false);
          expect(res.body.body.name).toBe('Alice');
          expect(res.body.body.nested).toEqual({ ok: 'val' });
          expect(Object.hasOwn(res.body.body, '__proto__')).toBe(false);
          expect(Object.hasOwn(res.body.body.nested, 'constructor')).toBe(false);
        });
    });
  });

  describe('Error Handler Hardening (No Internal / DB Leaks)', () => {
    it('normalizes Prisma P2002, P2025, P2003 and hides raw DB/internal errors on 500', async () => {
      const testApp = express();

      testApp.get('/p2002', () => {
        const err = new Error('Unique constraint failed on the fields: (`email`)');
        err.code = 'P2002';
        throw err;
      });
      testApp.get('/p2025', () => {
        const err = new Error('Record to update not found');
        err.code = 'P2025';
        throw err;
      });
      testApp.get('/p2003', () => {
        const err = new Error('Foreign key constraint failed on bookings_event_id_fkey');
        err.code = 'P2003';
        throw err;
      });
      testApp.get('/raw-db-crash', () => {
        throw new Error('FATAL: password authentication failed for postgres://secret@db');
      });
      testApp.get('/p2023', () => {
        const err = new Error('Inconsistent column data');
        err.code = 'P2023';
        throw err;
      });
      testApp.get('/p1001', () => {
        const err = new Error('Can not reach database server');
        err.code = 'P1001';
        throw err;
      });
      testApp.get('/zod-direct', () => {
        z.object({ email: z.string().email() }).parse({ email: 'bad' });
      });

      testApp.use(errorHandler);

      const r1 = await request(testApp).get('/p2002');
      expect(r1.status).toBe(409);
      expect(r1.body.message).toBe('Resource already exists');
      expect(JSON.stringify(r1.body)).not.toContain('email');

      const r2 = await request(testApp).get('/p2025');
      expect(r2.status).toBe(404);
      expect(r2.body.message).toBe('Requested resource not found');

      const r3 = await request(testApp).get('/p2003');
      expect(r3.status).toBe(409);
      expect(JSON.stringify(r3.body)).not.toContain('bookings_event_id_fkey');

      const r4 = await request(testApp).get('/raw-db-crash');
      expect(r4.status).toBe(500);
      expect(r4.body).toEqual({
        success: false,
        message: 'Internal server error',
        errors: [],
      });
      expect(JSON.stringify(r4.body)).not.toContain('postgres://');
      expect(r4.body.stack).toBeUndefined();

      expect((await request(testApp).get('/p2023')).status).toBe(400);
      expect((await request(testApp).get('/p1001')).status).toBe(503);
      expect((await request(testApp).get('/zod-direct')).status).toBe(422);
    });
  });

  describe('Payload Limits, CORS Preflight & Security Headers', () => {
    it('rejects oversized payloads exceeding REQUEST_BODY_LIMIT with 413 JSON error', async () => {
      const oversized = { data: 'a'.repeat(15 * 1024) };
      const res = await request(app).post('/api/auth/login').send(oversized);

      expect(res.status).toBe(413);
      expect(res.body).toEqual({
        success: false,
        message: 'Request payload exceeds allowed size limit',
        errors: [],
      });
    });

    it('handles CORS preflight for allowed origin with credentials and rejects disallowed origin', async () => {
      const allowed = await request(app)
        .options('/api/events')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Method', 'POST');

      expect(allowed.status).toBe(204);
      expect(allowed.headers['access-control-allow-origin']).toBe(
        'http://localhost:5173'
      );
      expect(allowed.headers['access-control-allow-credentials']).toBe('true');

      const blocked = await request(app)
        .options('/api/events')
        .set('Origin', 'https://evil.example.com')
        .set('Access-Control-Request-Method', 'POST');

      expect(blocked.status).toBe(403);

      const sameOrigin = await request(app)
        .post('/api/auth/login')
        .set('Host', 'localhost:4000')
        .set('Origin', 'http://localhost:4000')
        .send({ email: 'nobody@example.com', password: 'WrongPassword123!' });

      expect(sameOrigin.status).toBe(401);
      expect(sameOrigin.headers['access-control-allow-origin']).toBe(
        'http://localhost:4000'
      );
    });

    it('sets all required Helmet security headers', async () => {
      const res = await request(app).get('/api/health');

      expect(res.headers['x-powered-by']).toBeUndefined();
      expect(res.headers['x-frame-options']).toBe('DENY');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['referrer-policy']).toBe('no-referrer');
      expect(res.headers['strict-transport-security']).toContain('max-age=');
      expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    });
  });

  describe('Logger Redaction Policy', () => {
    it('redacts sensitive credential fields in Pino structured logs', async () => {
      const { REDACT_PATHS } = await import('../../src/config/logger.js');
      const chunks = [];
      const stream = new Writable({
        write(chunk, _encoding, callback) {
          chunks.push(chunk.toString());
          callback();
        },
      });

      const testLogger = pino({ redact: { paths: REDACT_PATHS, censor: '[REDACTED]' } }, stream);
      testLogger.info({
        password: 'SuperSecretPassword123',
        accessToken: 'jwt.access.token',
        refreshToken: 'jwt.refresh.token',
        SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_123',
      }, 'Security redaction test');

      const logLine = chunks.join('');
      expect(logLine).not.toContain('SuperSecretPassword123');
      expect(logLine).not.toContain('jwt.access.token');
      expect(logLine).not.toContain('jwt.refresh.token');
      expect(logLine).not.toContain('sb_secret_123');
      expect(logLine).toContain('[REDACTED]');
    });
  });
});
