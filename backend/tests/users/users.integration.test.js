import bcrypt from 'bcrypt';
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

async function createAndLoginUser({ name, email, password = 'StrongPassword123!', role = 'USER' }) {
  const prisma = getPrismaClient();
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      isActive: true,
    },
  });

  const loginRes = await request(app).post('/api/auth/login').send({
    email: email.toLowerCase(),
    password,
  });

  const cookies = loginRes.headers['set-cookie'];
  const csrfToken = extractCookieValue(cookies, env.CSRF_COOKIE_NAME);

  return { user, cookies, csrfToken };
}

describe('Phase 4 (Integration): User & Role Management', () => {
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

  describe('GET /api/users/me & PUT /api/users/me', () => {
    it('returns authenticated user profile without passwordHash', async () => {
      const { cookies } = await createAndLoginUser({
        name: 'Profile User',
        email: 'profile@example.com',
      });

      const res = await request(app).get('/api/users/me').set('Cookie', cookies);
      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe('profile@example.com');
      expect(res.body.data.user.passwordHash).toBeUndefined();

      const unauth = await request(app).get('/api/users/me');
      expect(unauth.status).toBe(401);
    });

    it('updates permitted profile fields, rejects role modification, and rejects duplicate email', async () => {
      const { cookies, csrfToken } = await createAndLoginUser({
        name: 'First Name',
        email: 'first@example.com',
      });
      await createAndLoginUser({
        name: 'Second Name',
        email: 'second@example.com',
      });

      const roleAttempt = await request(app)
        .put('/api/users/me')
        .set('Cookie', cookies)
        .set('X-CSRF-Token', csrfToken)
        .send({ name: 'Hacker', role: 'ADMIN' });
      expect(roleAttempt.status).toBe(422);

      const dupEmail = await request(app)
        .put('/api/users/me')
        .set('Cookie', cookies)
        .set('X-CSRF-Token', csrfToken)
        .send({ email: 'second@example.com' });
      expect(dupEmail.status).toBe(409);

      const updated = await request(app)
        .put('/api/users/me')
        .set('Cookie', cookies)
        .set('X-CSRF-Token', csrfToken)
        .send({ name: 'Updated Name', email: 'updated@example.com' });

      expect(updated.status).toBe(200);
      expect(updated.body.data.user.name).toBe('Updated Name');
      expect(updated.body.data.user.email).toBe('updated@example.com');
      expect(updated.body.data.user.role).toBe('USER');
    });
  });

  describe('Admin User Listing & Lookup', () => {
    it('forbids USER from accessing /api/admin/users and allows ADMIN / SUPER_ADMIN with pagination & filters', async () => {
      const normalUser = await createAndLoginUser({
        name: 'Normal User',
        email: 'normal@example.com',
      });
      const adminUser = await createAndLoginUser({
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'ADMIN',
      });

      const forbidden = await request(app)
        .get('/api/admin/users')
        .set('Cookie', normalUser.cookies);
      expect(forbidden.status).toBe(403);

      const listRes = await request(app)
        .get('/api/admin/users?page=1&limit=10&role=USER')
        .set('Cookie', adminUser.cookies);

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.users).toHaveLength(1);
      expect(listRes.body.data.users[0].email).toBe('normal@example.com');
      expect(listRes.body.data.users[0].passwordHash).toBeUndefined();
      expect(listRes.body.data.pagination).toEqual(
        expect.objectContaining({ page: 1, limit: 10, total: 1 })
      );

      const detailRes = await request(app)
        .get(`/api/admin/users/${normalUser.user.id}`)
        .set('Cookie', adminUser.cookies);
      expect(detailRes.status).toBe(200);
      expect(detailRes.body.data.user.id).toBe(normalUser.user.id);

      const badId = await request(app)
        .get('/api/admin/users/invalid-uuid')
        .set('Cookie', adminUser.cookies);
      expect(badId.status).toBe(422);

      const notFound = await request(app)
        .get('/api/admin/users/00000000-0000-4000-8000-000000000099')
        .set('Cookie', adminUser.cookies);
      expect(notFound.status).toBe(404);
    });
  });

  describe('SUPER_ADMIN User Creation, Status & Role Management', () => {
    it('prevents ADMIN from creating ADMIN/SUPER_ADMIN or changing roles/status', async () => {
      const target = await createAndLoginUser({
        name: 'Target User',
        email: 'target@example.com',
      });
      const admin = await createAndLoginUser({
        name: 'Admin Actor',
        email: 'adminactor@example.com',
        role: 'ADMIN',
      });

      const createAdminAttempt = await request(app)
        .post('/api/admin/users')
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          name: 'Blocked Super',
          email: 'blockedsuper@example.com',
          password: 'StrongPassword123!',
          role: 'SUPER_ADMIN',
        });
      expect(createAdminAttempt.status).toBe(403);

      const selfPromoteAttempt = await request(app)
        .patch(`/api/admin/users/${admin.user.id}/role`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({ role: 'SUPER_ADMIN' });
      expect(selfPromoteAttempt.status).toBe(403);

      const statusAttempt = await request(app)
        .patch(`/api/admin/users/${target.user.id}/status`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({ isActive: false });
      expect(statusAttempt.status).toBe(403);
    });

    it('allows SUPER_ADMIN to create ADMIN, update roles, and deactivate accounts with audit logs & token revocation', async () => {
      const target = await createAndLoginUser({
        name: 'Target User',
        email: 'target2@example.com',
      });
      const superAdmin = await createAndLoginUser({
        name: 'Super Admin',
        email: 'super@example.com',
        role: 'SUPER_ADMIN',
      });

      // Create ADMIN account
      const createAdminRes = await request(app)
        .post('/api/admin/users')
        .set('Cookie', superAdmin.cookies)
        .set('X-CSRF-Token', superAdmin.csrfToken)
        .send({
          name: 'Managed Admin',
          email: 'managedadmin@example.com',
          password: 'StrongPassword123!',
          role: 'ADMIN',
        });
      expect(createAdminRes.status).toBe(201);
      expect(createAdminRes.body.data.user.role).toBe('ADMIN');

      // Change user role
      const roleRes = await request(app)
        .patch(`/api/admin/users/${target.user.id}/role`)
        .set('Cookie', superAdmin.cookies)
        .set('X-CSRF-Token', superAdmin.csrfToken)
        .send({ role: 'ADMIN' });
      expect(roleRes.status).toBe(200);
      expect(roleRes.body.data.user.role).toBe('ADMIN');

      // Prevent self role change
      const selfRoleRes = await request(app)
        .patch(`/api/admin/users/${superAdmin.user.id}/role`)
        .set('Cookie', superAdmin.cookies)
        .set('X-CSRF-Token', superAdmin.csrfToken)
        .send({ role: 'USER' });
      expect(selfRoleRes.status).toBe(400);

      // Deactivate target user and verify session/refresh tokens are revoked
      const deactivateRes = await request(app)
        .patch(`/api/admin/users/${target.user.id}/status`)
        .set('Cookie', superAdmin.cookies)
        .set('X-CSRF-Token', superAdmin.csrfToken)
        .send({ isActive: false });
      expect(deactivateRes.status).toBe(200);
      expect(deactivateRes.body.data.user.isActive).toBe(false);

      const blockedMe = await request(app)
        .get('/api/users/me')
        .set('Cookie', target.cookies);
      expect(blockedMe.status).toBe(403);

      const blockedRefresh = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', target.cookies)
        .set('X-CSRF-Token', target.csrfToken);
      expect(blockedRefresh.status).toBe(401);

      // Prevent self-deactivation
      const selfDeactivate = await request(app)
        .patch(`/api/admin/users/${superAdmin.user.id}/status`)
        .set('Cookie', superAdmin.cookies)
        .set('X-CSRF-Token', superAdmin.csrfToken)
        .send({ isActive: false });
      expect(selfDeactivate.status).toBe(400);

      // Search users and handle missing user IDs + duplicate email on admin create
      const searchRes = await request(app)
        .get('/api/admin/users?q=managedadmin')
        .set('Cookie', superAdmin.cookies);
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data.users).toHaveLength(1);

      const dupCreateRes = await request(app)
        .post('/api/admin/users')
        .set('Cookie', superAdmin.cookies)
        .set('X-CSRF-Token', superAdmin.csrfToken)
        .send({
          name: 'Dup Admin',
          email: 'managedadmin@example.com',
          password: 'StrongPassword123!',
          role: 'ADMIN',
        });
      expect(dupCreateRes.status).toBe(409);

      const missingId = '00000000-0000-4000-8000-000000000099';
      expect(
        (
          await request(app)
            .patch(`/api/admin/users/${missingId}/status`)
            .set('Cookie', superAdmin.cookies)
            .set('X-CSRF-Token', superAdmin.csrfToken)
            .send({ isActive: false })
        ).status
      ).toBe(404);
      expect(
        (
          await request(app)
            .patch(`/api/admin/users/${missingId}/role`)
            .set('Cookie', superAdmin.cookies)
            .set('X-CSRF-Token', superAdmin.csrfToken)
            .send({ role: 'ADMIN' })
        ).status
      ).toBe(404);

      const auditLogs = await prisma.auditLog.findMany({
        where: { actorId: superAdmin.user.id },
        orderBy: { createdAt: 'asc' },
      });
      const actions = auditLogs.map((log) => log.action);
      expect(actions).toEqual(
        expect.arrayContaining([
          'ADMIN_ACCOUNT_CREATED',
          'USER_ROLE_UPDATED',
          'USER_STATUS_UPDATED',
        ])
      );
    });
  });
});
