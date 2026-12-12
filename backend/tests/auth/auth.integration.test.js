import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../../src/app.js';
import { disconnectDatabase, getPrismaClient } from '../../src/config/database.js';
import env from '../../src/config/env.js';

function extractCookieValue(setCookieHeaders = [], name) {
  const prefix = `${name}=`;
  const match = setCookieHeaders.find((header) => header.startsWith(prefix));
  if (!match) return null;
  return match.slice(prefix.length).split(';')[0];
}

describe('Phase 3 (Integration): Authentication & Authorization', () => {
  const prisma = getPrismaClient();

  beforeEach(async () => {
    await prisma.auditLog.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.auditLog.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany();
    await disconnectDatabase();
  });

  describe('POST /api/auth/register', () => {
    it('registers a USER with HTTP-only cookies and never returns passwordHash or tokens in body', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'Jane.Doe@example.com',
        password: 'StrongPassword123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toEqual(
        expect.objectContaining({
          name: 'Jane Doe',
          email: 'jane.doe@example.com',
          role: 'USER',
          isActive: true,
        })
      );
      expect(res.body.data.user.passwordHash).toBeUndefined();
      expect(res.body.data.accessToken).toBeUndefined();
      expect(res.body.data.refreshToken).toBeUndefined();

      const cookies = res.headers['set-cookie'] || [];
      const accessCookie = cookies.find((c) => c.startsWith('accessToken='));
      const refreshCookie = cookies.find((c) => c.startsWith('refreshToken='));
      const csrfCookie = cookies.find((c) => c.startsWith(`${env.CSRF_COOKIE_NAME}=`));

      expect(accessCookie).toContain('HttpOnly');
      expect(refreshCookie).toContain('HttpOnly');
      expect(csrfCookie).toBeDefined();

      const savedUser = await prisma.user.findUnique({
        where: { email: 'jane.doe@example.com' },
      });
      expect(savedUser).not.toBeNull();
      expect(savedUser.passwordHash).not.toBe('StrongPassword123!');
      expect(await bcrypt.compare('StrongPassword123!', savedUser.passwordHash)).toBe(true);
    });

    it('rejects role escalation field on public registration with 422', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Hacker',
        email: 'hacker@example.com',
        password: 'StrongPassword123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('registers ADMIN and SUPER_ADMIN when valid role authorization keys are provided and rejects wrong keys with 403', async () => {
      const wrongKeyRes = await request(app).post('/api/auth/register').send({
        name: 'Wrong Key Admin',
        email: 'wrongadmin@example.com',
        password: 'StrongPassword123!',
        role: 'ADMIN',
        registrationKey: 'invalid-admin-key-attempt',
      });
      expect(wrongKeyRes.status).toBe(403);
      expect(wrongKeyRes.body.success).toBe(false);

      const crossKeyRes = await request(app).post('/api/auth/register').send({
        name: 'Cross Role Key',
        email: 'crosskey@example.com',
        password: 'StrongPassword123!',
        role: 'SUPER_ADMIN',
        registrationKey: env.ADMIN_REGISTRATION_KEY,
      });
      expect(crossKeyRes.status).toBe(403);

      const adminRes = await request(app).post('/api/auth/register').send({
        name: 'Key Verified Admin',
        email: 'verifiedadmin@example.com',
        password: 'StrongPassword123!',
        role: 'ADMIN',
        registrationKey: env.ADMIN_REGISTRATION_KEY,
      });
      expect(adminRes.status).toBe(201);
      expect(adminRes.body.data.user.role).toBe('ADMIN');

      const superRes = await request(app).post('/api/auth/register').send({
        name: 'Key Verified Super Admin',
        email: 'verifiedsuper@example.com',
        password: 'StrongPassword123!',
        role: 'SUPER_ADMIN',
        registrationKey: env.SUPER_ADMIN_REGISTRATION_KEY,
      });
      expect(superRes.status).toBe(201);
      expect(superRes.body.data.user.role).toBe('SUPER_ADMIN');
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'User One',
        email: 'dup@example.com',
        password: 'StrongPassword123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'User Two',
        email: 'dup@example.com',
        password: 'StrongPassword123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login & GET /api/auth/me', () => {
    it('logs in successfully, sets cookies, and returns authenticated user on /api/auth/me', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Login User',
        email: 'login@example.com',
        password: 'StrongPassword123!',
      });

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'StrongPassword123!',
      });

      expect(loginRes.status).toBe(200);
      expect(loginRes.body.data.user.email).toBe('login@example.com');
      const cookies = loginRes.headers['set-cookie'];

      const meRes = await request(app).get('/api/auth/me').set('Cookie', cookies);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.email).toBe('login@example.com');
      expect(meRes.body.data.user.passwordHash).toBeUndefined();
    });

    it('returns generic 401 for incorrect password or unknown email', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Login User',
        email: 'user@example.com',
        password: 'StrongPassword123!',
      });

      const wrongPass = await request(app).post('/api/auth/login').send({
        email: 'user@example.com',
        password: 'WrongPassword123!',
      });

      const unknownEmail = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'WrongPassword123!',
      });

      expect(wrongPass.status).toBe(401);
      expect(unknownEmail.status).toBe(401);
      expect(wrongPass.body.message).toBe(unknownEmail.body.message);
    });

    it('rejects expired and invalid JWTs with 401', async () => {
      const expiredToken = jwt.sign(
        { sub: '00000000-0000-0000-0000-000000000001', role: 'USER', type: 'access' },
        env.JWT_ACCESS_SECRET,
        { expiresIn: '-5s' }
      );

      const expiredRes = await request(app)
        .get('/api/auth/me')
        .set('Cookie', [`accessToken=${expiredToken}`]);

      const invalidRes = await request(app)
        .get('/api/auth/me')
        .set('Cookie', ['accessToken=not.a.valid.jwt']);

      const missingRes = await request(app).get('/api/auth/me');

      expect(expiredRes.status).toBe(401);
      expect(invalidRes.status).toBe(401);
      expect(missingRes.status).toBe(401);
    });

    it('blocks deactivated accounts on login and protected endpoints', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Deactivated User',
        email: 'inactive@example.com',
        password: 'StrongPassword123!',
      });
      const cookies = regRes.headers['set-cookie'];

      await prisma.user.update({
        where: { email: 'inactive@example.com' },
        data: { isActive: false },
      });

      const meRes = await request(app).get('/api/auth/me').set('Cookie', cookies);
      expect(meRes.status).toBe(403);

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'inactive@example.com',
        password: 'StrongPassword123!',
      });
      expect(loginRes.status).toBe(403);
    });
  });

  describe('POST /api/auth/refresh, /logout & CSRF Protection', () => {
    it('rotates refresh tokens and revokes all sessions on reuse detection', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Refresh User',
        email: 'refresh@example.com',
        password: 'StrongPassword123!',
      });

      const initialCookies = regRes.headers['set-cookie'];
      const initialRefresh = extractCookieValue(initialCookies, 'refreshToken');
      const csrfToken = extractCookieValue(initialCookies, env.CSRF_COOKIE_NAME);

      const csrfFail = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', initialCookies);
      expect(csrfFail.status).toBe(403);

      const refreshRes = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', initialCookies)
        .set('X-CSRF-Token', csrfToken);

      expect(refreshRes.status).toBe(200);
      const rotatedCookies = refreshRes.headers['set-cookie'];
      const rotatedRefresh = extractCookieValue(rotatedCookies, 'refreshToken');
      const rotatedCsrf = extractCookieValue(rotatedCookies, env.CSRF_COOKIE_NAME);

      expect(rotatedRefresh).toBeTruthy();
      expect(rotatedRefresh).not.toBe(initialRefresh);

      // Reuse of the old rotated token must trigger reuse detection and revoke all sessions
      const reuseRes = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', initialCookies)
        .set('X-CSRF-Token', csrfToken);

      expect(reuseRes.status).toBe(401);

      // Even the previously valid rotated token must now be revoked
      const postReuseRes = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', rotatedCookies)
        .set('X-CSRF-Token', rotatedCsrf);

      expect(postReuseRes.status).toBe(401);
    });

    it('revokes refresh token on logout and clears cookies', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Logout User',
        email: 'logout@example.com',
        password: 'StrongPassword123!',
      });
      const cookies = regRes.headers['set-cookie'];
      const csrfToken = extractCookieValue(cookies, env.CSRF_COOKIE_NAME);

      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', cookies)
        .set('X-CSRF-Token', csrfToken);

      expect(logoutRes.status).toBe(200);

      const refreshAfterLogout = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', cookies)
        .set('X-CSRF-Token', csrfToken);

      expect(refreshAfterLogout.status).toBe(401);
    });

    it('issues a CSRF token on GET /api/auth/csrf-token and reflects DB role updates via authenticate', async () => {
      const csrfRes = await request(app).get('/api/auth/csrf-token');
      expect(csrfRes.status).toBe(200);
      expect(csrfRes.body.data.csrfToken).toBeTruthy();

      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Role Sync User',
        email: 'rolesync@example.com',
        password: 'StrongPassword123!',
      });
      const cookies = regRes.headers['set-cookie'];

      await prisma.user.update({
        where: { email: 'rolesync@example.com' },
        data: { role: 'ADMIN' },
      });

      const meRes = await request(app).get('/api/auth/me').set('Cookie', cookies);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.role).toBe('ADMIN');
    });

    it('rejects missing, invalid, and expired refresh tokens, and handles logout without cookie', async () => {
      const noCookieRefresh = await request(app).post('/api/auth/refresh');
      expect(noCookieRefresh.status).toBe(401);

      const badCookieRefresh = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', ['refreshToken=bad.jwt.value', `${env.CSRF_COOKIE_NAME}=tok`])
        .set('X-CSRF-Token', 'tok');
      expect(badCookieRefresh.status).toBe(401);

      const unknownValidJwt = jwt.sign(
        {
          sub: '00000000-0000-4000-8000-000000000001',
          jti: '00000000-0000-4000-8000-000000000002',
          type: 'refresh',
        },
        env.JWT_REFRESH_SECRET,
        { expiresIn: '1h' }
      );
      const unknownDbRefresh = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', [`refreshToken=${unknownValidJwt}`, `${env.CSRF_COOKIE_NAME}=tok`])
        .set('X-CSRF-Token', 'tok');
      expect(unknownDbRefresh.status).toBe(401);

      const logoutNoCookie = await request(app).post('/api/auth/logout');
      expect(logoutNoCookie.status).toBe(200);
    });

    it('sets SameSite=None; Secure; Partitioned cookies and X-CSRF-Token header for cross-origin HTTPS requests (Vercel -> Render)', async () => {
      const allowedOrigin = env.allowedOrigins[0];
      const crossOriginRes = await request(app)
        .post('/api/auth/register')
        .set('Origin', allowedOrigin)
        .set('Host', 'api.onrender.com')
        .set('X-Forwarded-Proto', 'https')
        .send({
          name: 'Vercel Deploy User',
          email: 'vercel.user@example.com',
          password: 'StrongPassword123!',
        });

      expect(crossOriginRes.status).toBe(201);
      const cookies = crossOriginRes.headers['set-cookie'] || [];
      const accessCookie = cookies.find((c) => c.startsWith('accessToken='));
      const csrfCookie = cookies.find((c) => c.startsWith(`${env.CSRF_COOKIE_NAME}=`));

      expect(accessCookie).toContain('SameSite=None');
      expect(accessCookie).toContain('Secure');
      expect(accessCookie).toContain('Partitioned');
      expect(accessCookie).toContain('HttpOnly');
      expect(csrfCookie).toContain('SameSite=None');
      expect(crossOriginRes.headers['x-csrf-token']).toBe(
        extractCookieValue(cookies, env.CSRF_COOKIE_NAME)
      );
    });
  });
});
