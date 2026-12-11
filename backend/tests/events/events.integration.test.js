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

function futureIso(daysFromNow = 10) {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

describe('Phase 5 (Integration): Event CRUD & Search APIs', () => {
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

  describe('Event Creation & RBAC', () => {
    it('forbids USER from creating an event (403)', async () => {
      const user = await createAndLoginUser({
        name: 'Regular User',
        email: 'user@example.com',
      });

      const res = await request(app)
        .post('/api/events')
        .set('Cookie', user.cookies)
        .set('X-CSRF-Token', user.csrfToken)
        .send({
          eventCode: 'EVT-USER-1',
          name: 'Blocked Event',
          description: 'Users cannot create events',
          venue: 'Main Hall',
          category: 'Tech',
          date: futureIso(5),
          ticketPrice: '25.00',
          totalSeats: 100,
        });

      expect(res.status).toBe(403);
    });

    it('allows ADMIN to create an event and rejects duplicate eventCode (409)', async () => {
      const admin = await createAndLoginUser({
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'ADMIN',
      });

      const payload = {
        eventCode: 'EVT-CONF-2026',
        name: 'Summit 2026',
        description: 'Full-stack engineering summit',
        venue: 'Mumbai Expo',
        category: 'Technology',
        date: futureIso(15),
        ticketPrice: '149.50',
        totalSeats: 250,
      };

      const createRes = await request(app)
        .post('/api/events')
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send(payload);

      expect(createRes.status).toBe(201);
      expect(createRes.body.data.event).toEqual(
        expect.objectContaining({
          eventCode: 'EVT-CONF-2026',
          name: 'Summit 2026',
          ticketPrice: '149.50',
          totalSeats: 250,
          availableSeats: 250,
          createdById: admin.user.id,
        })
      );

      const dupRes = await request(app)
        .post('/api/events')
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send(payload);

      expect(dupRes.status).toBe(409);
    });

    it('persists imageUrl on event creation and rejects disallowed non-image file MIME types (422)', async () => {
      const admin = await createAndLoginUser({
        name: 'Media Admin',
        email: 'media.admin@example.com',
        role: 'ADMIN',
      });

      const withImageRes = await request(app)
        .post('/api/events')
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          eventCode: 'EVT-IMG-2027',
          name: 'Cloudinary Showcase',
          description: 'Event with cover image URL',
          venue: 'Mumbai Hub',
          category: 'Technology',
          date: futureIso(10),
          ticketPrice: '999.00',
          totalSeats: 100,
          imageUrl: 'https://res.cloudinary.com/demo/image/upload/incubyte/showcase.webp',
        });

      expect(withImageRes.status).toBe(201);
      expect(withImageRes.body.data.event.imageUrl).toBe(
        'https://res.cloudinary.com/demo/image/upload/incubyte/showcase.webp'
      );

      const badMimeRes = await request(app)
        .post('/api/events')
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .field('eventCode', 'EVT-BAD-MIME')
        .field('name', 'Bad File Upload')
        .field('description', 'Should reject text file')
        .field('venue', 'Delhi Hall')
        .field('category', 'Technology')
        .field('date', futureIso(12))
        .field('ticketPrice', '500.00')
        .field('totalSeats', '50')
        .attach('image', Buffer.from('not an image'), {
          filename: 'script.txt',
          contentType: 'text/plain',
        });

      expect(badMimeRes.status).toBe(422);
    });
  });

  describe('Event Update, Add Seats & Deletion', () => {
    it('updates event details, adds seats atomically, and deletes unbooked events', async () => {
      const admin = await createAndLoginUser({
        name: 'Admin Manager',
        email: 'manager@example.com',
        role: 'ADMIN',
      });

      const createRes = await request(app)
        .post('/api/events')
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          eventCode: 'EVT-LIVE-1',
          name: 'Live Concert',
          description: 'Acoustic evening',
          venue: 'Pune Arena',
          category: 'Music',
          date: futureIso(10),
          ticketPrice: '75.00',
          totalSeats: 100,
        });

      const eventId = createRes.body.data.event.id;

      const updateRes = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({
          venue: 'Pune Grand Arena',
          ticketPrice: '89.99',
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.event.venue).toBe('Pune Grand Arena');
      expect(updateRes.body.data.event.ticketPrice).toBe('89.99');

      const addSeatsRes = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({ seats: 50 });

      expect(addSeatsRes.status).toBe(200);
      expect(addSeatsRes.body.data.event.totalSeats).toBe(150);
      expect(addSeatsRes.body.data.event.availableSeats).toBe(150);

      const deleteRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken);

      expect(deleteRes.status).toBe(200);

      const getDeleted = await request(app).get(`/api/events/${eventId}`);
      expect(getDeleted.status).toBe(404);
    });

    it('prevents deleting an event that has existing bookings (409)', async () => {
      const admin = await createAndLoginUser({
        name: 'Admin User',
        email: 'admin-del@example.com',
        role: 'ADMIN',
      });
      const buyer = await createAndLoginUser({
        name: 'Buyer User',
        email: 'buyer@example.com',
      });

      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-BOOKED-1',
          name: 'Booked Show',
          description: 'Has bookings',
          venue: 'Delhi Hall',
          category: 'Theater',
          date: new Date(futureIso(8)),
          ticketPrice: '50.00',
          totalSeats: 20,
          availableSeats: 18,
          createdById: admin.user.id,
        },
      });

      await prisma.booking.create({
        data: {
          userId: buyer.user.id,
          eventId: event.id,
          tickets: 2,
          unitPrice: '50.00',
          totalPrice: '100.00',
          status: 'CONFIRMED',
        },
      });

      const deleteRes = await request(app)
        .delete(`/api/events/${event.id}`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken);

      expect(deleteRes.status).toBe(409);
    });
  });

  describe('Public Event Browsing, Search & Filtering', () => {
    it('lists events with pagination/sorting and supports search by name, venue, category, price, and date range', async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'EVT-S1',
            name: 'Indie Rock Night',
            description: 'Live guitars',
            venue: 'Mumbai Dome',
            category: 'Music',
            date: new Date(futureIso(5)),
            ticketPrice: '40.00',
            totalSeats: 100,
            availableSeats: 100,
          },
          {
            eventCode: 'EVT-S2',
            name: 'Cloud Architecture Summit',
            description: 'Distributed systems',
            venue: 'Bengaluru Tech Park',
            category: 'Technology',
            date: new Date(futureIso(12)),
            ticketPrice: '120.00',
            totalSeats: 300,
            availableSeats: 300,
          },
          {
            eventCode: 'EVT-S3',
            name: 'Classical Symphony',
            description: 'Orchestra night',
            venue: 'Mumbai Opera',
            category: 'Music',
            date: new Date(futureIso(20)),
            ticketPrice: '85.00',
            totalSeats: 150,
            availableSeats: 150,
          },
        ],
      });

      const listRes = await request(app).get('/api/events?page=1&limit=2');
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.events).toHaveLength(2);
      expect(listRes.body.data.events[0].eventCode).toBe('EVT-S1');
      expect(listRes.body.data.pagination.total).toBe(3);

      const byName = await request(app).get('/api/events/search?name=Symphony');
      expect(byName.status).toBe(200);
      expect(byName.body.data.events).toHaveLength(1);
      expect(byName.body.data.events[0].eventCode).toBe('EVT-S3');

      const byVenue = await request(app).get('/api/events/search?venue=Mumbai');
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.data.events).toHaveLength(2);

      const byCategoryAndPrice = await request(app).get(
        '/api/events/search?category=Music&minPrice=50&maxPrice=100'
      );
      expect(byCategoryAndPrice.status).toBe(200);
      expect(byCategoryAndPrice.body.data.events).toHaveLength(1);
      expect(byCategoryAndPrice.body.data.events[0].eventCode).toBe('EVT-S3');

      const byDateRange = await request(app).get(
        `/api/events/search?startDate=${encodeURIComponent(futureIso(10))}&endDate=${encodeURIComponent(futureIso(15))}`
      );
      expect(byDateRange.status).toBe(200);
      expect(byDateRange.body.data.events).toHaveLength(1);
      expect(byDateRange.body.data.events[0].eventCode).toBe('EVT-S2');

      const detailRes = await request(app).get(
        `/api/events/${byName.body.data.events[0].id}`
      );
      expect(detailRes.status).toBe(200);
      expect(detailRes.body.data.event.eventCode).toBe('EVT-S3');

      const byQuery = await request(app).get('/api/events/search?q=Distributed&upcoming=true');
      expect(byQuery.status).toBe(200);
      expect(byQuery.body.data.events).toHaveLength(1);
      expect(byQuery.body.data.events[0].eventCode).toBe('EVT-S2');

      const upcomingList = await request(app).get('/api/events?upcoming=true');
      expect(upcomingList.status).toBe(200);
      expect(upcomingList.body.data.events).toHaveLength(3);
    });

    it('handles event update edge cases: 404 missing, 409 duplicate eventCode, and 400 reducing totalSeats below booked', async () => {
      const admin = await createAndLoginUser({
        name: 'Edge Admin',
        email: 'edge-admin@example.com',
        role: 'ADMIN',
      });
      const buyer = await createAndLoginUser({
        name: 'Edge Buyer',
        email: 'edge-buyer@example.com',
      });

      const ev1 = await prisma.event.create({
        data: {
          eventCode: 'EVT-E1',
          name: 'Event 1',
          description: 'Desc 1',
          venue: 'Venue 1',
          category: 'Tech',
          date: new Date(futureIso(8)),
          ticketPrice: '20.00',
          totalSeats: 10,
          availableSeats: 5,
        },
      });
      await prisma.event.create({
        data: {
          eventCode: 'EVT-E2',
          name: 'Event 2',
          description: 'Desc 2',
          venue: 'Venue 2',
          category: 'Tech',
          date: new Date(futureIso(9)),
          ticketPrice: '20.00',
          totalSeats: 10,
          availableSeats: 10,
        },
      });

      await prisma.booking.create({
        data: {
          userId: buyer.user.id,
          eventId: ev1.id,
          tickets: 5,
          unitPrice: '20.00',
          totalPrice: '100.00',
          status: 'CONFIRMED',
        },
      });

      // Duplicate eventCode on update
      const dupUpdate = await request(app)
        .put(`/api/events/${ev1.id}`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({ eventCode: 'EVT-E2' });
      expect(dupUpdate.status).toBe(409);

      // Reducing totalSeats below booked (5) must fail with 400
      const shrinkFail = await request(app)
        .put(`/api/events/${ev1.id}`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({ totalSeats: 3 });
      expect(shrinkFail.status).toBe(400);

      // Increasing totalSeats updates availableSeats proportionally
      const expandOk = await request(app)
        .put(`/api/events/${ev1.id}`)
        .set('Cookie', admin.cookies)
        .set('X-CSRF-Token', admin.csrfToken)
        .send({ totalSeats: 20 });
      expect(expandOk.status).toBe(200);
      expect(expandOk.body.data.event.availableSeats).toBe(15);

      const missingId = '00000000-0000-4000-8000-000000000099';
      expect(
        (
          await request(app)
            .put(`/api/events/${missingId}`)
            .set('Cookie', admin.cookies)
            .set('X-CSRF-Token', admin.csrfToken)
            .send({ name: 'Ghost' })
        ).status
      ).toBe(404);
      expect(
        (
          await request(app)
            .delete(`/api/events/${missingId}`)
            .set('Cookie', admin.cookies)
            .set('X-CSRF-Token', admin.csrfToken)
        ).status
      ).toBe(404);
      expect(
        (
          await request(app)
            .post(`/api/events/${missingId}/add-seats`)
            .set('Cookie', admin.cookies)
            .set('X-CSRF-Token', admin.csrfToken)
            .send({ seats: 5 })
        ).status
      ).toBe(404);
    });
  });
});
