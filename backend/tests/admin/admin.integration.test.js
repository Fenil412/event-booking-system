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

function offsetDaysIso(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

describe('Phase 8 (Integration): Admin Dashboard & Audit Logs', () => {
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
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await disconnectDatabase();
  });

  it('forbids USER from accessing dashboard endpoints (403) and forbids ADMIN from audit logs (403)', async () => {
    const user = await createAndLoginUser({ name: 'User', email: 'u@example.com' });
    const admin = await createAndLoginUser({
      name: 'Admin',
      email: 'a@example.com',
      role: 'ADMIN',
    });

    for (const path of [
      '/api/admin/dashboard/stats',
      '/api/admin/dashboard/revenue',
      '/api/admin/dashboard/events',
      '/api/admin/audit-logs',
    ]) {
      const res = await request(app).get(path).set('Cookie', user.cookies);
      expect(res.status).toBe(403);
    }

    const adminAuditRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Cookie', admin.cookies);
    expect(adminAuditRes.status).toBe(403);
  });

  it('returns accurate Decimal revenue, booking stats, and event-wise revenue excluding cancelled bookings', async () => {
    const buyer = await createAndLoginUser({ name: 'Buyer', email: 'buyer@example.com' });
    const admin = await createAndLoginUser({
      name: 'Admin',
      email: 'admin@example.com',
      role: 'ADMIN',
    });
    const superAdmin = await createAndLoginUser({
      name: 'Super',
      email: 'super@example.com',
      role: 'SUPER_ADMIN',
    });

    const ev1 = await prisma.event.create({
      data: {
        eventCode: 'EVT-D1',
        name: 'Summit Alpha',
        description: 'Tech summit',
        venue: 'Mumbai',
        category: 'Tech',
        date: new Date(offsetDaysIso(10)),
        ticketPrice: '29.99',
        totalSeats: 100,
        availableSeats: 100,
        createdById: admin.user.id,
      },
    });

    const ev2 = await prisma.event.create({
      data: {
        eventCode: 'EVT-D2',
        name: 'Past Gala',
        description: 'Past event',
        venue: 'Delhi',
        category: 'Music',
        date: new Date(offsetDaysIso(-5)),
        ticketPrice: '50.00',
        totalSeats: 50,
        availableSeats: 48,
        createdById: admin.user.id,
      },
    });

    // Book 3 tickets on ev1 (89.97 confirmed)
    await request(app)
      .post(`/api/events/${ev1.id}/book`)
      .set('Cookie', buyer.cookies)
      .set('X-CSRF-Token', buyer.csrfToken)
      .send({ tickets: 3 });

    // Book 2 tickets on ev1 and cancel them (excluded from revenue)
    const cancelBookRes = await request(app)
      .post(`/api/events/${ev1.id}/book`)
      .set('Cookie', buyer.cookies)
      .set('X-CSRF-Token', buyer.csrfToken)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/bookings/${cancelBookRes.body.data.booking.id}/cancel`)
      .set('Cookie', buyer.cookies)
      .set('X-CSRF-Token', buyer.csrfToken);

    // Seed a confirmed booking on ev2 (100.00 confirmed)
    await prisma.booking.create({
      data: {
        userId: buyer.user.id,
        eventId: ev2.id,
        tickets: 2,
        unitPrice: '50.00',
        totalPrice: '100.00',
        status: 'CONFIRMED',
      },
    });

    // Stats endpoint
    const statsRes = await request(app)
      .get('/api/admin/dashboard/stats')
      .set('Cookie', admin.cookies);

    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.stats).toEqual({
      totalUsers: 3,
      activeUsers: 3,
      totalEvents: 2,
      upcomingEvents: 1,
      totalBookings: 3,
      confirmedBookings: 2,
      cancelledBookings: 1,
      totalTicketsSold: 5,
      totalRevenue: '189.97',
    });

    // Revenue endpoint (event-wise)
    const revRes = await request(app)
      .get('/api/admin/dashboard/revenue')
      .set('Cookie', admin.cookies);

    expect(revRes.status).toBe(200);
    expect(revRes.body.data.summary.totalRevenue).toBe('189.97');
    expect(revRes.body.data.events).toHaveLength(2);
    expect(revRes.body.data.events[0]).toEqual(
      expect.objectContaining({
        eventCode: 'EVT-D2',
        ticketsSold: 2,
        revenue: '100.00',
      })
    );
    expect(revRes.body.data.events[1]).toEqual(
      expect.objectContaining({
        eventCode: 'EVT-D1',
        ticketsSold: 3,
        revenue: '89.97',
      })
    );

    // Events dashboard endpoint
    const eventsRes = await request(app)
      .get('/api/admin/dashboard/events?upcoming=true')
      .set('Cookie', admin.cookies);
    expect(eventsRes.status).toBe(200);
    expect(eventsRes.body.data.events).toHaveLength(1);
    expect(eventsRes.body.data.events[0]).toEqual(
      expect.objectContaining({
        eventCode: 'EVT-D1',
        bookedSeats: 3,
        revenue: '89.97',
      })
    );

    // SUPER_ADMIN audit logs endpoint
    const auditRes = await request(app)
      .get('/api/admin/audit-logs?action=BOOKING_CREATED')
      .set('Cookie', superAdmin.cookies);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.data.auditLogs.length).toBeGreaterThanOrEqual(2);
    expect(auditRes.body.data.pagination).toEqual(
      expect.objectContaining({ page: 1, limit: 20 })
    );

    // Additional revenue sort modes and date range filter
    const revByTickets = await request(app)
      .get('/api/admin/dashboard/revenue?sortBy=ticketsSold&sortOrder=asc')
      .set('Cookie', admin.cookies);
    expect(revByTickets.status).toBe(200);
    expect(revByTickets.body.data.events[0].eventCode).toBe('EVT-D2');

    const revByName = await request(app)
      .get('/api/admin/dashboard/revenue?sortBy=name&sortOrder=asc')
      .set('Cookie', admin.cookies);
    expect(revByName.status).toBe(200);
    expect(revByName.body.data.events[0].eventCode).toBe('EVT-D2');

    const revByDateRange = await request(app)
      .get(
        `/api/admin/dashboard/revenue?sortBy=date&sortOrder=asc&startDate=${encodeURIComponent(offsetDaysIso(1))}`
      )
      .set('Cookie', admin.cookies);
    expect(revByDateRange.status).toBe(200);
    expect(revByDateRange.body.data.events).toHaveLength(1);
    expect(revByDateRange.body.data.events[0].eventCode).toBe('EVT-D1');
  });
});
