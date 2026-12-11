import bcrypt from 'bcrypt';
import Decimal from 'decimal.js';
import { disconnectDatabase, getPrismaClient } from '../src/config/database.js';
import logger from '../src/config/logger.js';

const BCRYPT_ROUNDS = 10;

const DEMO_USERS = [
  // Extra SUPER_ADMIN & ADMIN accounts
  { name: 'Kavya Desai', email: 'kavya.desai@velora.in', role: 'SUPER_ADMIN', isActive: true },
  { name: 'Rohan Mehta', email: 'rohan.mehta@velora.in', role: 'ADMIN', isActive: true },
  { name: 'Ananya Iyer', email: 'ananya.iyer@velora.in', role: 'ADMIN', isActive: true },
  { name: 'Vikram Sharma', email: 'vikram.sharma@velora.in', role: 'ADMIN', isActive: true },
  { name: 'Neha Kapoor', email: 'neha.kapoor@velora.in', role: 'ADMIN', isActive: true },

  // Active USER accounts across India
  { name: 'Aarav Patel', email: 'aarav.patel@example.in', role: 'USER', isActive: true },
  { name: 'Diya Shah', email: 'diya.shah@example.in', role: 'USER', isActive: true },
  { name: 'Arjun Nair', email: 'arjun.nair@example.in', role: 'USER', isActive: true },
  { name: 'Meera Kulkarni', email: 'meera.kulkarni@example.in', role: 'USER', isActive: true },
  { name: 'Kabir Verma', email: 'kabir.verma@example.in', role: 'USER', isActive: true },
  { name: 'Ishita Chatterjee', email: 'ishita.chatterjee@example.in', role: 'USER', isActive: true },
  { name: 'Siddharth Rao', email: 'siddharth.rao@example.in', role: 'USER', isActive: true },
  { name: 'Tanya Malhotra', email: 'tanya.malhotra@example.in', role: 'USER', isActive: true },
  { name: 'Aditya Joshi', email: 'aditya.joshi@example.in', role: 'USER', isActive: true },
  { name: 'Riya Sen', email: 'riya.sen@example.in', role: 'USER', isActive: true },
  { name: 'Dev Bhatt', email: 'dev.bhatt@example.in', role: 'USER', isActive: true },
  { name: 'Pooja Menon', email: 'pooja.menon@example.in', role: 'USER', isActive: true },
  { name: 'Karan Gill', email: 'karan.gill@example.in', role: 'USER', isActive: true },
  { name: 'Sneha Reddy', email: 'sneha.reddy@example.in', role: 'USER', isActive: true },
  { name: 'Manav Agarwal', email: 'manav.agarwal@example.in', role: 'USER', isActive: true },
  { name: 'Nisha Chauhan', email: 'nisha.chauhan@example.in', role: 'USER', isActive: true },
  { name: 'Pranav Deshmukh', email: 'pranav.deshmukh@example.in', role: 'USER', isActive: true },
  { name: 'Sakshi Tiwari', email: 'sakshi.tiwari@example.in', role: 'USER', isActive: true },
  { name: 'Yash Pandya', email: 'yash.pandya@example.in', role: 'USER', isActive: true },
  { name: 'Kriti Bansal', email: 'kriti.bansal@example.in', role: 'USER', isActive: true },
  { name: 'Harsh Solanki', email: 'harsh.solanki@example.in', role: 'USER', isActive: true },

  // Inactive USER accounts for status filtering
  { name: 'Nikita Pillai', email: 'nikita.pillai@example.in', role: 'USER', isActive: false },
  { name: 'Rahul Khatri', email: 'rahul.khatri@example.in', role: 'USER', isActive: false },
  { name: 'Simran Kaur', email: 'simran.kaur@example.in', role: 'USER', isActive: false },
];

const DEMO_EVENTS = [
  // Upcoming events across India
  {
    eventCode: 'MUM-TECH-2027',
    name: 'India AI & Cloud Architecture Summit',
    description:
      'Flagship engineering conference covering distributed Postgres systems, LLM infrastructure, observability, and cloud-native scalability across Indian engineering teams.',
    venue: 'Jio World Convention Centre, Mumbai',
    category: 'Technology',
    date: '2027-02-14T09:30:00.000Z',
    ticketPrice: '2999.00',
    totalSeats: 400,
  },
  {
    eventCode: 'BLR-TECH-2027',
    name: 'Bengaluru Rust & Systems Conf',
    description:
      'Two-day deep dive into low-latency backends, high-throughput event pipelines, and production databases led by principal architects.',
    venue: 'BIEC Exhibition Centre, Bengaluru',
    category: 'Technology',
    date: '2027-03-08T09:00:00.000Z',
    ticketPrice: '2499.00',
    totalSeats: 320,
  },
  {
    eventCode: 'MUM-MUS-2027',
    name: 'Sunburn Echoes Electronic Live',
    description:
      'Open-air sunset electronic and synth-wave festival featuring holographic stage design and Dolby Atmos sound systems.',
    venue: 'Mahalaxmi Racecourse, Mumbai',
    category: 'Music',
    date: '2027-01-24T17:30:00.000Z',
    ticketPrice: '3499.00',
    totalSeats: 800,
  },
  {
    eventCode: 'AMD-MUS-2027',
    name: 'Sabarmati Sufi & Folk Resonance',
    description:
      'An atmospheric riverside musical evening celebrating Gujarati folk fusions and classical Sufi ensembles under the winter sky.',
    venue: 'Sabarmati Riverfront Event Park, Ahmedabad',
    category: 'Music',
    date: '2027-01-18T18:30:00.000Z',
    ticketPrice: '999.00',
    totalSeats: 500,
  },
  {
    eventCode: 'GOA-MUS-2027',
    name: 'Goa Sunset Indie Waves Festival',
    description:
      'Coastal multi-stage indie rock, acoustic, and electronic music gathering at Vagator cliffside amphitheatre.',
    venue: 'Vagator Hilltop Arena, Goa',
    category: 'Music',
    date: '2027-04-03T16:00:00.000Z',
    ticketPrice: '4299.00',
    totalSeats: 600,
  },
  {
    eventCode: 'DEL-BUS-2027',
    name: 'Bharat Fintech & Founders Conclave',
    description:
      'Executive summit uniting UPI payment innovators, SaaS founders, and institutional venture leaders for policy and growth keynotes.',
    venue: 'Bharat Mandapam, New Delhi',
    category: 'Business',
    date: '2027-02-27T10:00:00.000Z',
    ticketPrice: '5999.00',
    totalSeats: 350,
  },
  {
    eventCode: 'HYD-BUS-2027',
    name: 'Deccan SaaS & Venture Forum',
    description:
      'Practical workshops on enterprise B2B sales, unit economics, and global expansion from Hyderabad tech corridors.',
    venue: 'HITEX Exhibition Centre, Hyderabad',
    category: 'Business',
    date: '2027-03-19T09:30:00.000Z',
    ticketPrice: '1999.00',
    totalSeats: 260,
  },
  {
    eventCode: 'AMD-SPO-2027',
    name: 'Gujarat T20 Champions Night Showcase',
    description:
      'Floodlit exhibition cricket night with live drone show, fan zone attractions, and premier hospitality seating.',
    venue: 'Narendra Modi Stadium Plaza, Ahmedabad',
    category: 'Sports',
    date: '2027-03-28T19:00:00.000Z',
    ticketPrice: '1799.00',
    totalSeats: 1200,
  },
  {
    eventCode: 'BLR-SPO-2027',
    name: 'Bengaluru Midnight Urban Marathon Expo',
    description:
      '10K and 21K city night run complete with RFID timing chips, recovery lounges, and live finish-line entertainment.',
    venue: 'Palace Grounds, Bengaluru',
    category: 'Sports',
    date: '2027-05-09T20:00:00.000Z',
    ticketPrice: '899.00',
    totalSeats: 900,
  },
  {
    eventCode: 'PUN-SPO-2027',
    name: 'Pro Badminton Masters Pune Open',
    description:
      'Quarter-final and semi-final championship doubleheader featuring top-ranked national and international shuttlers.',
    venue: 'Balewadi Stadium Arena, Pune',
    category: 'Sports',
    date: '2027-04-17T15:00:00.000Z',
    ticketPrice: '1250.00',
    totalSeats: 450,
  },
  {
    eventCode: 'DEL-ENT-2027',
    name: 'All-Star Standup Comedy Special: Delhi',
    description:
      '90 minutes of razor-sharp observational comedy and improv in an intimate acoustic theatre setting.',
    venue: 'Siri Fort Auditorium, New Delhi',
    category: 'Entertainment',
    date: '2027-01-31T19:30:00.000Z',
    ticketPrice: '1499.00',
    totalSeats: 280,
  },
  {
    eventCode: 'GGN-ENT-2027',
    name: 'CyberHub Cinema & Symphony Orchestra',
    description:
      'Iconic film scores performed live by a 40-piece symphony orchestra synchronized to restored big-screen projections.',
    venue: 'DLF CyberHub Amphitheatre, Gurugram',
    category: 'Entertainment',
    date: '2027-02-20T18:30:00.000Z',
    ticketPrice: '2199.00',
    totalSeats: 340,
  },
  {
    eventCode: 'MUM-CONF-2027',
    name: 'Design Systems & Product Craft India',
    description:
      'Annual gathering for design engineers, UX architects, and accessibility advocates sharing tokens, motion, and React patterns.',
    venue: 'NSCI Dome Worli, Mumbai',
    category: 'Conferences',
    date: '2027-04-24T09:00:00.000Z',
    ticketPrice: '3299.00',
    totalSeats: 300,
  },
  {
    eventCode: 'CHE-CONF-2027',
    name: 'DeepTech & Robotics India Conference',
    description:
      'Keynotes and live hardware demonstrations covering autonomous mobility, edge AI, and industrial semiconductor design.',
    venue: 'Chennai Trade Centre, Chennai',
    category: 'Conferences',
    date: '2027-05-15T09:30:00.000Z',
    ticketPrice: '2750.00',
    totalSeats: 380,
  },
  {
    eventCode: 'KOL-CONF-2027',
    name: 'Eastern Innovation & Green Energy Forum',
    description:
      'Clean-tech leaders, EV infrastructure planners, and researchers discussing sustainable urban grids across Eastern India.',
    venue: 'Biswa Bangla Convention Centre, Kolkata',
    category: 'Conferences',
    date: '2027-06-05T10:00:00.000Z',
    ticketPrice: '1599.00',
    totalSeats: 420,
  },
  {
    eventCode: 'MUM-THT-2027',
    name: 'The Midnight Stage: Modern Drama Premier',
    description:
      'Critically acclaimed contemporary Hindi-English theatrical production staged in full surround acoustics.',
    venue: 'NCPA Tata Theatre, Mumbai',
    category: 'Theatre',
    date: '2027-02-07T19:00:00.000Z',
    ticketPrice: '1199.00',
    totalSeats: 220,
  },
  {
    eventCode: 'JAI-THT-2027',
    name: 'Rajputana Heritage Folk Theatre Night',
    description:
      'Vibrant dramatic storytelling blending classical Rajasthani puppetry, live sarangi, and courtyard stage lighting.',
    venue: 'Jawahar Kala Kendra, Jaipur',
    category: 'Theatre',
    date: '2027-03-14T18:30:00.000Z',
    ticketPrice: '799.00',
    totalSeats: 190,
  },
  {
    eventCode: 'BLR-THT-2027',
    name: 'Ranga Shankara Experimental Monologues',
    description:
      'Curated evening of three contemporary short plays exploring urban life, memory, and technology.',
    venue: 'Ranga Shankara Theatre, Bengaluru',
    category: 'Theatre',
    date: '2027-04-11T19:30:00.000Z',
    ticketPrice: '650.00',
    totalSeats: 180,
  },
  {
    eventCode: 'PUN-WRK-2027',
    name: 'Full-Stack React 19 & Postgres Workshop',
    description:
      'Hands-on full-day coding bootcamp building transactional APIs, HTTP-only cookie auth, and performant Vite SPAs.',
    venue: 'Senapati Bapat Tech Campus, Pune',
    category: 'Workshops',
    date: '2027-02-22T10:00:00.000Z',
    ticketPrice: '1499.00',
    totalSeats: 80,
  },
  {
    eventCode: 'HYD-WRK-2027',
    name: 'Applied GenAI Agents & RAG Lab',
    description:
      'Interactive lab building evaluation-driven retrieval pipelines, structured tool calling, and guardrails.',
    venue: 'T-Hub Phase 2, Hyderabad',
    category: 'Workshops',
    date: '2027-03-26T10:00:00.000Z',
    ticketPrice: '1899.00',
    totalSeats: 90,
  },
  {
    eventCode: 'SUR-WRK-2027',
    name: 'D2C Brand Scaling & UI/UX Masterclass',
    description:
      'Practical full-day workshop for Surat entrepreneurs covering conversion rate optimization and modern e-commerce stacks.',
    venue: 'VNSGU Convention Hall, Surat',
    category: 'Workshops',
    date: '2027-04-19T10:30:00.000Z',
    ticketPrice: '799.00',
    totalSeats: 120,
  },
  {
    eventCode: 'KOC-MUS-2027',
    name: 'Malabar Classical & Fusion Waterfront Concert',
    description:
      'Backwater open-air concert pairing Carnatic violin virtuosos with contemporary percussion ensembles.',
    venue: 'Bolgatty Palace Grounds, Kochi',
    category: 'Music',
    date: '2027-05-02T18:00:00.000Z',
    ticketPrice: '1399.00',
    totalSeats: 360,
  },
  {
    eventCode: 'CHD-THT-2027',
    name: 'Punjab Literary & Stage Festival',
    description:
      'Stage adaptations, spoken poetry, and live dramatic readings celebrating North Indian storytelling.',
    venue: 'Tagore Theatre Sector 18, Chandigarh',
    category: 'Theatre',
    date: '2027-05-22T17:30:00.000Z',
    ticketPrice: '599.00',
    totalSeats: 240,
  },
  {
    eventCode: 'IND-BUS-2027',
    name: 'Central India Startup & MSME Summit',
    description:
      'Founders, angel networks, and industrial leaders exploring manufacturing tech and regional SaaS growth.',
    venue: 'Brilliant Convention Centre, Indore',
    category: 'Business',
    date: '2027-06-12T09:30:00.000Z',
    ticketPrice: '1199.00',
    totalSeats: 300,
  },
  {
    eventCode: 'LKO-CONF-2027',
    name: 'Awadh Digital Governance & Tech Expo',
    description:
      'Public-sector digital transformation, DPI case studies, and civic tech architecture demonstrations.',
    venue: 'Indira Gandhi Pratishthan, Lucknow',
    category: 'Conferences',
    date: '2027-06-25T10:00:00.000Z',
    ticketPrice: '899.00',
    totalSeats: 350,
  },
  {
    eventCode: 'UDR-ENT-2027',
    name: 'Lake Pichola Acoustic Heritage Gala',
    description:
      'Exclusive heritage courtyard evening featuring classical sitar, curated lighting, and royal hospitality.',
    venue: 'Fateh Prakash Courtyard, Udaipur',
    category: 'Entertainment',
    date: '2027-07-10T19:00:00.000Z',
    ticketPrice: '6999.00',
    totalSeats: 140,
  },
  {
    eventCode: 'CHE-MUS-2027',
    name: 'Margazhi Classical Virtuoso Gala',
    description:
      'Evening vocal and mridangam recital hosted inside Chennai’s historic acoustic concert hall.',
    venue: 'Music Academy Auditorium, Chennai',
    category: 'Music',
    date: '2027-07-24T18:00:00.000Z',
    ticketPrice: '1299.00',
    totalSeats: 280,
  },
  {
    eventCode: 'KOL-ENT-2027',
    name: 'Kolkata Jazz & Blues Collective Night',
    description:
      'Smooth brass quartets, vinyl listening lounges, and contemporary acoustic sets at Science City.',
    venue: 'Science City Auditorium, Kolkata',
    category: 'Entertainment',
    date: '2027-08-08T19:00:00.000Z',
    ticketPrice: '1099.00',
    totalSeats: 310,
  },

  // Sold-Out upcoming showcase events (bookings below will fill 100% of totalSeats)
  {
    eventCode: 'BLR-SOLDOUT-2027',
    name: 'Indie Founders Fireside Supper (VIP)',
    description:
      'Ultra-intimate 20-seat closed-door founders roundtable with live Q&A and networking dinner.',
    venue: 'Indiranagar Loft Stage, Bengaluru',
    category: 'Business',
    date: '2027-01-29T19:00:00.000Z',
    ticketPrice: '4999.00',
    totalSeats: 10,
    fillSoldOut: true,
  },
  {
    eventCode: 'AMD-SOLDOUT-2027',
    name: 'Architectural Photography Heritage Walk',
    description:
      'Small-group golden-hour guided photography workshop through Ahmedabad’s UNESCO pol architecture.',
    venue: 'Tagore Memorial Hall, Ahmedabad',
    category: 'Workshops',
    date: '2027-02-05T06:30:00.000Z',
    ticketPrice: '499.00',
    totalSeats: 8,
    fillSoldOut: true,
  },

  // Past events (occurred earlier in 2026 so Upcoming Only vs All Events filter differs cleanly)
  {
    eventCode: 'DEL-PAST-2026',
    name: 'India Open Source Summit 2026',
    description:
      'Completed annual open-source maintainer summit covering Linux tooling, Node.js internals, and security.',
    venue: 'Pragati Maidan Hall 4, New Delhi',
    category: 'Technology',
    date: '2026-09-12T09:30:00.000Z',
    ticketPrice: '1499.00',
    totalSeats: 250,
    isPast: true,
  },
  {
    eventCode: 'MUM-PAST-2026',
    name: 'Monsoon Acoustic Sessions 2026',
    description:
      'Completed unplugged indie singer-songwriter showcase overlooking Marine Drive.',
    venue: 'NCPA Experimental Theatre, Mumbai',
    category: 'Music',
    date: '2026-08-22T19:00:00.000Z',
    ticketPrice: '899.00',
    totalSeats: 180,
    isPast: true,
  },
  {
    eventCode: 'HYD-PAST-2026',
    name: 'Hyderabad Cloud Native Con 2026',
    description:
      'Completed Kubernetes, observability, and serverless architecture conference.',
    venue: 'Gachibowli Convention Centre, Hyderabad',
    category: 'Conferences',
    date: '2026-10-18T09:00:00.000Z',
    ticketPrice: '2199.00',
    totalSeats: 300,
    isPast: true,
  },
  {
    eventCode: 'JAI-PAST-2026',
    name: 'Pink City Winter Art & Theatre 2026',
    description:
      'Completed cultural theatre festival staged at Birla Auditorium.',
    venue: 'Birla Auditorium, Jaipur',
    category: 'Theatre',
    date: '2026-11-15T18:00:00.000Z',
    ticketPrice: '699.00',
    totalSeats: 210,
    isPast: true,
  },
];

async function run() {
  const prisma = getPrismaClient();
  const passwordHash = await bcrypt.hash('DemoPass!2026', BCRYPT_ROUNDS);

  // 1. Clean up any temporary integration probe records cleanly if present
  await prisma.booking.deleteMany({
    where: {
      OR: [
        { user: { email: { startsWith: 'liveuser_' } } },
        { event: { eventCode: { startsWith: 'LIVE1_' } } },
      ],
    },
  });
  await prisma.event.deleteMany({
    where: { eventCode: { startsWith: 'LIVE1_' } },
  });
  await prisma.user.deleteMany({
    where: {
      OR: [
        { email: { startsWith: 'liveuser_' } },
        { email: { startsWith: 'liveadmin_' } },
      ],
    },
  });

  // 2. Upsert Users
  const userRecords = [];
  for (const u of DEMO_USERS) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      userRecords.push(existing);
    } else {
      const created = await prisma.user.create({
        data: {
          name: u.name,
          email: u.email,
          passwordHash,
          role: u.role,
          isActive: u.isActive,
        },
      });
      userRecords.push(created);
    }
  }

  const allAdmins = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] }, isActive: true },
  });
  const activeRegularUsers = await prisma.user.findMany({
    where: { role: 'USER', isActive: true },
  });

  // 3. Upsert Events
  const eventRecords = [];
  for (let i = 0; i < DEMO_EVENTS.length; i += 1) {
    const ev = DEMO_EVENTS[i];
    const existing = await prisma.event.findUnique({ where: { eventCode: ev.eventCode } });
    if (existing) {
      eventRecords.push({ meta: ev, db: existing });
    } else {
      const creator = allAdmins[i % allAdmins.length];
      const created = await prisma.event.create({
        data: {
          eventCode: ev.eventCode,
          name: ev.name,
          description: ev.description,
          venue: ev.venue,
          category: ev.category,
          date: new Date(ev.date),
          ticketPrice: ev.ticketPrice,
          totalSeats: ev.totalSeats,
          availableSeats: ev.totalSeats,
          createdById: creator?.id || null,
        },
      });
      eventRecords.push({ meta: ev, db: created });
    }
  }

  // 4. Create realistic CONFIRMED & CANCELLED bookings if an event has 0 bookings yet
  let createdBookingsCount = 0;
  const auditPayload = [];

  for (let i = 0; i < eventRecords.length; i += 1) {
    const { meta, db } = eventRecords[i];
    const existingBookingsCount = await prisma.booking.count({
      where: { eventId: db.id },
    });

    if (existingBookingsCount > 0) {
      continue;
    }

    if (meta.fillSoldOut) {
      // Fill 100% of seats across 2-3 users plus 1 cancelled booking
      let remaining = db.totalSeats;
      let uIdx = i;
      while (remaining > 0) {
        const qty = Math.min(remaining, 4);
        const user = activeRegularUsers[uIdx % activeRegularUsers.length];
        const totalPrice = new Decimal(db.ticketPrice.toString()).mul(qty).toFixed(2);
        const bookedAt = new Date(Date.now() - (uIdx % 12 + 1) * 86400 * 1000);
        const booking = await prisma.booking.create({
          data: {
            userId: user.id,
            eventId: db.id,
            tickets: qty,
            unitPrice: db.ticketPrice,
            totalPrice,
            status: 'CONFIRMED',
            bookedAt,
          },
        });
        createdBookingsCount += 1;
        remaining -= qty;
        uIdx += 1;
        auditPayload.push({
          actorId: user.id,
          action: 'BOOKING_CREATED',
          entityType: 'Booking',
          entityId: booking.id,
          metadata: { eventCode: db.eventCode, tickets: qty, totalPrice },
          createdAt: bookedAt,
        });
      }

      // Also add 1 cancelled booking on sold-out event for realistic history
      const cancelUser = activeRegularUsers[(i + 7) % activeRegularUsers.length];
      const cancelPrice = new Decimal(db.ticketPrice.toString()).mul(2).toFixed(2);
      const cancelBookedAt = new Date(Date.now() - 18 * 86400 * 1000);
      const cancelledAt = new Date(Date.now() - 15 * 86400 * 1000);
      const cBooking = await prisma.booking.create({
        data: {
          userId: cancelUser.id,
          eventId: db.id,
          tickets: 2,
          unitPrice: db.ticketPrice,
          totalPrice: cancelPrice,
          status: 'CANCELLED',
          bookedAt: cancelBookedAt,
          cancelledAt,
        },
      });
      createdBookingsCount += 1;
      auditPayload.push({
        actorId: cancelUser.id,
        action: 'BOOKING_CANCELLED',
        entityType: 'Booking',
        entityId: cBooking.id,
        metadata: { eventCode: db.eventCode, ticketsRestored: 2 },
        createdAt: cancelledAt,
      });

      await prisma.event.update({
        where: { id: db.id },
        data: { availableSeats: 0 },
      });
      continue;
    }

    // Regular upcoming and past events: 2 confirmed bookings + 1 cancelled booking per event
    let confirmedSeats = 0;
    const confirmedCounts = [2 + (i % 4), 1 + ((i + 2) % 3), 3 + (i % 2)];

    for (let j = 0; j < confirmedCounts.length; j += 1) {
      const qty = confirmedCounts[j];
      if (confirmedSeats + qty > db.totalSeats) break;
      const user = activeRegularUsers[(i * 3 + j) % activeRegularUsers.length];
      const totalPrice = new Decimal(db.ticketPrice.toString()).mul(qty).toFixed(2);
      const daysAgo = meta.isPast ? 120 + j * 10 : (i % 15) + j * 2 + 1;
      const bookedAt = new Date(Date.now() - daysAgo * 86400 * 1000);

      const booking = await prisma.booking.create({
        data: {
          userId: user.id,
          eventId: db.id,
          tickets: qty,
          unitPrice: db.ticketPrice,
          totalPrice,
          status: 'CONFIRMED',
          bookedAt,
        },
      });
      confirmedSeats += qty;
      createdBookingsCount += 1;

      auditPayload.push({
        actorId: user.id,
        action: 'BOOKING_CREATED',
        entityType: 'Booking',
        entityId: booking.id,
        metadata: { eventCode: db.eventCode, tickets: qty, totalPrice },
        createdAt: bookedAt,
      });
    }

    // Add 1 cancelled booking per event
    const cancelQty = 1 + (i % 2);
    const cancelUser = activeRegularUsers[(i * 5 + 4) % activeRegularUsers.length];
    const cancelTotal = new Decimal(db.ticketPrice.toString()).mul(cancelQty).toFixed(2);
    const bookedAt = new Date(Date.now() - (meta.isPast ? 130 : 20 + (i % 10)) * 86400 * 1000);
    const cancelledAt = new Date(bookedAt.getTime() + 2 * 86400 * 1000);

    const cancelledBooking = await prisma.booking.create({
      data: {
        userId: cancelUser.id,
        eventId: db.id,
        tickets: cancelQty,
        unitPrice: db.ticketPrice,
        totalPrice: cancelTotal,
        status: 'CANCELLED',
        bookedAt,
        cancelledAt,
      },
    });
    createdBookingsCount += 1;

    auditPayload.push({
      actorId: cancelUser.id,
      action: 'BOOKING_CANCELLED',
      entityType: 'Booking',
      entityId: cancelledBooking.id,
      metadata: { eventCode: db.eventCode, ticketsRestored: cancelQty },
      createdAt: cancelledAt,
    });

    await prisma.event.update({
      where: { id: db.id },
      data: { availableSeats: db.totalSeats - confirmedSeats },
    });

    const creator = allAdmins[i % allAdmins.length];
    auditPayload.push({
      actorId: creator?.id || null,
      action: 'EVENT_CREATED',
      entityType: 'Event',
      entityId: db.id,
      metadata: { eventCode: db.eventCode, venue: db.venue, category: db.category },
      createdAt: new Date(Date.now() - (35 + i) * 86400 * 1000),
    });
  }

  // Add governance audit logs for demo admins/inactive users if newly seeded
  if (auditPayload.length > 0) {
    const superAdmin = allAdmins.find((a) => a.role === 'SUPER_ADMIN') || allAdmins[0];
    for (const u of userRecords.filter((x) => !x.isActive || x.role === 'ADMIN')) {
      auditPayload.push({
        actorId: superAdmin?.id || null,
        action: u.isActive ? 'USER_ROLE_UPDATED' : 'USER_STATUS_UPDATED',
        entityType: 'User',
        entityId: u.id,
        metadata: { role: u.role, isActive: u.isActive },
        createdAt: new Date(Date.now() - 25 * 86400 * 1000),
      });
    }

    await prisma.auditLog.createMany({
      data: auditPayload,
    });
  }

  const summary = {
    users: await prisma.user.count(),
    events: await prisma.event.count(),
    bookings: await prisma.booking.count(),
    confirmedBookings: await prisma.booking.count({ where: { status: 'CONFIRMED' } }),
    cancelledBookings: await prisma.booking.count({ where: { status: 'CANCELLED' } }),
    auditLogs: await prisma.auditLog.count(),
    newlyCreatedBookings: createdBookingsCount,
  };

  logger.info(summary, 'Rich India demo dataset seeded cleanly');
  console.log('SEED_SUMMARY=' + JSON.stringify(summary));
}

run()
  .catch((err) => {
    logger.error({ err }, 'Demo dataset seed failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
