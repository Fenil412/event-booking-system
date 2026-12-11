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

describe('Phase 7 (Integration): Booking Cancellation & Seat Restoration', () => {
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

  it('cancels own booking before event starts, restores seats atomically, and logs AuditLog', async () => {
    const owner = await createAndLoginUser({ name: 'Owner', email: 'owner@example.com' });

    const event = await prisma.event.create({
      data: {
        eventCode: 'EVT-CANCEL-1',
        name: 'Jazz Evening',
        description: 'Live jazz',
        venue: 'Blue Note',
        category: 'Music',
        date: new Date(offsetDaysIso(5)),
        ticketPrice: '40.00',
        totalSeats: 10,
        availableSeats: 10,
      },
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({ tickets: 4 });
    expect(bookRes.status).toBe(201);
    const bookingId = bookRes.body.data.booking.id;

    const afterBookEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(afterBookEvent.availableSeats).toBe(6);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('CANCELLED');
    expect(cancelRes.body.data.booking.cancelledAt).toBeTruthy();
    expect(cancelRes.body.data.booking.event.availableSeats).toBe(10);

    const restoredEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(restoredEvent.availableSeats).toBe(10);

    const auditLog = await prisma.auditLog.findFirst({
      where: {
        actorId: owner.user.id,
        action: 'BOOKING_CANCELLED',
        entityId: bookingId,
      },
    });
    expect(auditLog).not.toBeNull();
  });

  it('prevents another user AND prevents ADMIN/SUPER_ADMIN from cancelling someone else booking (Rule 12)', async () => {
    const owner = await createAndLoginUser({ name: 'Owner', email: 'owner2@example.com' });
    const otherUser = await createAndLoginUser({ name: 'Other', email: 'other@example.com' });
    const admin = await createAndLoginUser({
      name: 'Admin',
      email: 'admin-cancel@example.com',
      role: 'ADMIN',
    });
    const superAdmin = await createAndLoginUser({
      name: 'SuperAdmin',
      email: 'super-cancel@example.com',
      role: 'SUPER_ADMIN',
    });

    const event = await prisma.event.create({
      data: {
        eventCode: 'EVT-CANCEL-OWN',
        name: 'Ownership Show',
        description: 'Strict ownership',
        venue: 'Hall C',
        category: 'Theater',
        date: new Date(offsetDaysIso(6)),
        ticketPrice: '60.00',
        totalSeats: 15,
        availableSeats: 15,
      },
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({ tickets: 2 });
    const bookingId = bookRes.body.data.booking.id;

    for (const actor of [otherUser, admin, superAdmin]) {
      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Cookie', actor.cookies)
        .set('X-CSRF-Token', actor.csrfToken);

      expect(res.status).toBe(403);
    }

    const stillConfirmed = await prisma.booking.findUnique({ where: { id: bookingId } });
    expect(stillConfirmed.status).toBe('CONFIRMED');
  });

  it('rejects double cancellation (409) and past/started event cancellation (400)', async () => {
    const owner = await createAndLoginUser({ name: 'Owner', email: 'owner3@example.com' });

    const futureEvent = await prisma.event.create({
      data: {
        eventCode: 'EVT-DBL-CANCEL',
        name: 'Double Cancel Test',
        description: 'Test',
        venue: 'Hall D',
        category: 'Tech',
        date: new Date(offsetDaysIso(4)),
        ticketPrice: '30.00',
        totalSeats: 10,
        availableSeats: 10,
      },
    });

    const bookRes = await request(app)
      .post(`/api/events/${futureEvent.id}/book`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({ tickets: 3 });
    const bookingId = bookRes.body.data.booking.id;

    const firstCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken);
    expect(firstCancel.status).toBe(200);

    const secondCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken);
    expect(secondCancel.status).toBe(409);

    const eventCheck = await prisma.event.findUnique({ where: { id: futureEvent.id } });
    expect(eventCheck.availableSeats).toBe(10);

    // Started / past event cancellation must be rejected
    const pastEvent = await prisma.event.create({
      data: {
        eventCode: 'EVT-STARTED',
        name: 'Already Started',
        description: 'Started',
        venue: 'Hall E',
        category: 'Music',
        date: new Date(offsetDaysIso(-1)),
        ticketPrice: '20.00',
        totalSeats: 10,
        availableSeats: 8,
      },
    });

    const pastBooking = await prisma.booking.create({
      data: {
        userId: owner.user.id,
        eventId: pastEvent.id,
        tickets: 2,
        unitPrice: '20.00',
        totalPrice: '40.00',
        status: 'CONFIRMED',
      },
    });

    const pastCancelRes = await request(app)
      .post(`/api/bookings/${pastBooking.id}/cancel`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken);
    expect(pastCancelRes.status).toBe(400);

    const pastEventAfter = await prisma.event.findUnique({ where: { id: pastEvent.id } });
    expect(pastEventAfter.availableSeats).toBe(8);
  });

  it('restores seats exactly once under concurrent cancellation requests', async () => {
    const owner = await createAndLoginUser({ name: 'Racer Owner', email: 'racer@example.com' });

    const event = await prisma.event.create({
      data: {
        eventCode: 'EVT-CONC-CANCEL',
        name: 'Concurrent Cancel Show',
        description: 'Testing simultaneous cancel',
        venue: 'Arena X',
        category: 'Concert',
        date: new Date(offsetDaysIso(9)),
        ticketPrice: '50.00',
        totalSeats: 10,
        availableSeats: 10,
      },
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Cookie', owner.cookies)
      .set('X-CSRF-Token', owner.csrfToken)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.data.booking.id;

    const cancelResponses = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set('Cookie', owner.cookies)
          .set('X-CSRF-Token', owner.csrfToken)
      )
    );

    const successes = cancelResponses.filter((r) => r.status === 200);
    const conflicts = cancelResponses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(1);
    expect(conflicts).toHaveLength(4);

    const refreshedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(refreshedEvent.availableSeats).toBe(10);
  });

  it('returns 404 for non-existent booking and 422 for invalid UUID', async () => {
    const user = await createAndLoginUser({ name: 'User', email: 'u404@example.com' });

    const badUuid = await request(app)
      .post('/api/bookings/not-a-uuid/cancel')
      .set('Cookie', user.cookies)
      .set('X-CSRF-Token', user.csrfToken);
    expect(badUuid.status).toBe(422);

    const notFound = await request(app)
      .post('/api/bookings/00000000-0000-4000-8000-000000000099/cancel')
      .set('Cookie', user.cookies)
      .set('X-CSRF-Token', user.csrfToken);
    expect(notFound.status).toBe(404);
  });
});
