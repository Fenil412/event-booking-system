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

describe('Phase 6 (Integration): Ticket Booking & Concurrent Protection', () => {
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

  describe('POST /api/events/:id/book', () => {
    it('books tickets atomically, computes exact Decimal totalPrice, and decrements availableSeats', async () => {
      const user = await createAndLoginUser({
        name: 'Ticket Buyer',
        email: 'buyer@example.com',
      });

      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-BOOK-1',
          name: 'Tech Gala',
          description: 'Annual gala',
          venue: 'Grand Hall',
          category: 'Technology',
          date: new Date(offsetDaysIso(10)),
          ticketPrice: '19.99',
          totalSeats: 10,
          availableSeats: 10,
        },
      });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Cookie', user.cookies)
        .set('X-CSRF-Token', user.csrfToken)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.data.booking).toEqual(
        expect.objectContaining({
          userId: user.user.id,
          eventId: event.id,
          tickets: 3,
          unitPrice: '19.99',
          totalPrice: '59.97',
          status: 'CONFIRMED',
        })
      );

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent.availableSeats).toBe(7);
    });

    it('rejects zero, negative, insufficient seats, and past event bookings', async () => {
      const user = await createAndLoginUser({
        name: 'Buyer Two',
        email: 'buyer2@example.com',
      });

      const futureEvent = await prisma.event.create({
        data: {
          eventCode: 'EVT-SMALL',
          name: 'Small Workshop',
          description: 'Limited seats',
          venue: 'Room 101',
          category: 'Workshop',
          date: new Date(offsetDaysIso(5)),
          ticketPrice: '25.00',
          totalSeats: 2,
          availableSeats: 2,
        },
      });

      const pastEvent = await prisma.event.create({
        data: {
          eventCode: 'EVT-PAST-BOOK',
          name: 'Past Show',
          description: 'Ended',
          venue: 'Old Hall',
          category: 'Music',
          date: new Date(offsetDaysIso(-2)),
          ticketPrice: '30.00',
          totalSeats: 50,
          availableSeats: 50,
        },
      });

      const zeroRes = await request(app)
        .post(`/api/events/${futureEvent.id}/book`)
        .set('Cookie', user.cookies)
        .set('X-CSRF-Token', user.csrfToken)
        .send({ tickets: 0 });
      expect(zeroRes.status).toBe(422);

      const negRes = await request(app)
        .post(`/api/events/${futureEvent.id}/book`)
        .set('Cookie', user.cookies)
        .set('X-CSRF-Token', user.csrfToken)
        .send({ tickets: -1 });
      expect(negRes.status).toBe(422);

      const overRes = await request(app)
        .post(`/api/events/${futureEvent.id}/book`)
        .set('Cookie', user.cookies)
        .set('X-CSRF-Token', user.csrfToken)
        .send({ tickets: 5 });
      expect(overRes.status).toBe(409);

      const pastRes = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Cookie', user.cookies)
        .set('X-CSRF-Token', user.csrfToken)
        .send({ tickets: 1 });
      expect(pastRes.status).toBe(400);

      const untouched = await prisma.event.findUnique({ where: { id: futureEvent.id } });
      expect(untouched.availableSeats).toBe(2);
    });
  });

  describe('Booking Retrieval & Ownership Enforcement', () => {
    it('returns personal bookings, blocks cross-user access, and allows ADMIN on /api/admin/bookings', async () => {
      const userA = await createAndLoginUser({ name: 'User A', email: 'a@example.com' });
      const userB = await createAndLoginUser({ name: 'User B', email: 'b@example.com' });
      const admin = await createAndLoginUser({
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'ADMIN',
      });

      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-HIST',
          name: 'History Event',
          description: 'Testing retrieval',
          venue: 'Hall B',
          category: 'Conference',
          date: new Date(offsetDaysIso(7)),
          ticketPrice: '45.00',
          totalSeats: 20,
          availableSeats: 20,
        },
      });

      const bookARes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Cookie', userA.cookies)
        .set('X-CSRF-Token', userA.csrfToken)
        .send({ tickets: 2 });
      const bookingAId = bookARes.body.data.booking.id;

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Cookie', userB.cookies)
        .set('X-CSRF-Token', userB.csrfToken)
        .send({ tickets: 1 });

      const myBookingsRes = await request(app)
        .get('/api/bookings/me')
        .set('Cookie', userA.cookies);
      expect(myBookingsRes.status).toBe(200);
      expect(myBookingsRes.body.data.bookings).toHaveLength(1);
      expect(myBookingsRes.body.data.bookings[0].id).toBe(bookingAId);
      expect(myBookingsRes.body.data.bookings[0].event.eventCode).toBe('EVT-HIST');

      const crossUserRes = await request(app)
        .get(`/api/bookings/${bookingAId}`)
        .set('Cookie', userB.cookies);
      expect(crossUserRes.status).toBe(403);

      const ownerDetailRes = await request(app)
        .get(`/api/bookings/${bookingAId}`)
        .set('Cookie', userA.cookies);
      expect(ownerDetailRes.status).toBe(200);
      expect(ownerDetailRes.body.data.booking.id).toBe(bookingAId);

      const userAdminAttempt = await request(app)
        .get('/api/admin/bookings')
        .set('Cookie', userA.cookies);
      expect(userAdminAttempt.status).toBe(403);

      const adminListRes = await request(app)
        .get('/api/admin/bookings')
        .set('Cookie', admin.cookies);
      expect(adminListRes.status).toBe(200);
      expect(adminListRes.body.data.bookings).toHaveLength(2);
      expect(adminListRes.body.data.bookings[0].user.passwordHash).toBeUndefined();

      // Missing booking and missing event 404 checks
      const missingId = '00000000-0000-4000-8000-000000000099';
      expect(
        (await request(app).get(`/api/bookings/${missingId}`).set('Cookie', userA.cookies)).status
      ).toBe(404);
      expect(
        (
          await request(app)
            .post(`/api/events/${missingId}/book`)
            .set('Cookie', userA.cookies)
            .set('X-CSRF-Token', userA.csrfToken)
            .send({ tickets: 1 })
        ).status
      ).toBe(404);
    });
  });

  describe('Concurrent Booking Protection', () => {
    it('allows only one winner when multiple users simultaneously book the last available seat', async () => {
      const users = await Promise.all(
        Array.from({ length: 5 }, (_, idx) =>
          createAndLoginUser({
            name: `Racer ${idx}`,
            email: `racer${idx}@example.com`,
          })
        )
      );

      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-LAST-SEAT',
          name: 'Final Seat Show',
          description: 'Only one seat left',
          venue: 'Arena 1',
          category: 'Concert',
          date: new Date(offsetDaysIso(14)),
          ticketPrice: '99.00',
          totalSeats: 1,
          availableSeats: 1,
        },
      });

      const responses = await Promise.all(
        users.map((u) =>
          request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Cookie', u.cookies)
            .set('X-CSRF-Token', u.csrfToken)
            .send({ tickets: 1 })
        )
      );

      const successes = responses.filter((r) => r.status === 201);
      const conflicts = responses.filter((r) => r.status === 409);

      expect(successes).toHaveLength(1);
      expect(conflicts).toHaveLength(4);

      const refreshedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(refreshedEvent.availableSeats).toBe(0);

      const confirmedBookings = await prisma.booking.findMany({
        where: { eventId: event.id, status: 'CONFIRMED' },
      });
      expect(confirmedBookings).toHaveLength(1);
    });

    it('never overbooks under concurrent multi-ticket requests', async () => {
      const users = await Promise.all(
        Array.from({ length: 8 }, (_, idx) =>
          createAndLoginUser({
            name: `Concurrent ${idx}`,
            email: `concurrent${idx}@example.com`,
          })
        )
      );

      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-MULTI-CONC',
          name: 'Multi Seat Concert',
          description: '5 seats available, 8 users requesting 2 seats each',
          venue: 'Arena 2',
          category: 'Concert',
          date: new Date(offsetDaysIso(14)),
          ticketPrice: '50.00',
          totalSeats: 5,
          availableSeats: 5,
        },
      });

      const responses = await Promise.all(
        users.map((u) =>
          request(app)
            .post(`/api/events/${event.id}/book`)
            .set('Cookie', u.cookies)
            .set('X-CSRF-Token', u.csrfToken)
            .send({ tickets: 2 })
        )
      );

      const successes = responses.filter((r) => r.status === 201);
      const conflicts = responses.filter((r) => r.status === 409);

      expect(successes).toHaveLength(2);
      expect(conflicts).toHaveLength(6);

      const refreshedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(refreshedEvent.availableSeats).toBe(1);

      const aggregate = await prisma.booking.aggregate({
        where: { eventId: event.id, status: 'CONFIRMED' },
        _sum: { tickets: true },
      });
      expect(aggregate._sum.tickets).toBe(4);
      expect(aggregate._sum.tickets + refreshedEvent.availableSeats).toBe(
        refreshedEvent.totalSeats
      );
    });
  });
});
