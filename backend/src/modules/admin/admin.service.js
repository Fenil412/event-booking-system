import Decimal from 'decimal.js';
import { getPrismaClient } from '../../config/database.js';

function toMoney(value) {
  return new Decimal(value ? value.toString() : '0').toFixed(2);
}

export async function getDashboardStats() {
  const prisma = getPrismaClient();
  const now = new Date();

  const [
    totalUsers,
    activeUsers,
    totalEvents,
    upcomingEvents,
    confirmedBookings,
    cancelledBookings,
    confirmedAggregate,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.event.count(),
    prisma.event.count({ where: { date: { gte: now } } }),
    prisma.booking.count({ where: { status: 'CONFIRMED' } }),
    prisma.booking.count({ where: { status: 'CANCELLED' } }),
    prisma.booking.aggregate({
      where: { status: 'CONFIRMED' },
      _sum: {
        tickets: true,
        totalPrice: true,
      },
    }),
  ]);

  return {
    stats: {
      totalUsers,
      activeUsers,
      totalEvents,
      upcomingEvents,
      totalBookings: confirmedBookings + cancelledBookings,
      confirmedBookings,
      cancelledBookings,
      totalTicketsSold: confirmedAggregate._sum.tickets ?? 0,
      totalRevenue: toMoney(confirmedAggregate._sum.totalPrice),
    },
  };
}

export async function getEventWiseRevenue({
  page,
  limit,
  sortBy,
  sortOrder,
  startDate,
  endDate,
}) {
  const prisma = getPrismaClient();

  const eventWhere =
    startDate || endDate
      ? {
          date: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {};

  const events = await prisma.event.findMany({
    where: eventWhere,
    select: {
      id: true,
      eventCode: true,
      name: true,
      venue: true,
      category: true,
      date: true,
      ticketPrice: true,
      totalSeats: true,
      availableSeats: true,
      imageUrl: true,
    },
  });

  const eventIds = events.map((ev) => ev.id);

  const grouped =
    eventIds.length > 0
      ? await prisma.booking.groupBy({
          by: ['eventId'],
          where: {
            eventId: { in: eventIds },
            status: 'CONFIRMED',
          },
          _count: { id: true },
          _sum: {
            tickets: true,
            totalPrice: true,
          },
        })
      : [];

  const statsByEventId = new Map(
    grouped.map((row) => [
      row.eventId,
      {
        confirmedBookingsCount: row._count.id,
        ticketsSold: row._sum.tickets ?? 0,
        revenueDecimal: new Decimal(
          row._sum.totalPrice ? row._sum.totalPrice.toString() : '0'
        ),
      },
    ])
  );

  let totalRevenueDecimal = new Decimal('0');
  let totalTicketsSold = 0;

  const combined = events.map((ev) => {
    const stats = statsByEventId.get(ev.id) ?? {
      confirmedBookingsCount: 0,
      ticketsSold: 0,
      revenueDecimal: new Decimal('0'),
    };

    totalRevenueDecimal = totalRevenueDecimal.add(stats.revenueDecimal);
    totalTicketsSold += stats.ticketsSold;

    return {
      eventId: ev.id,
      eventCode: ev.eventCode,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      date: ev.date,
      ticketPrice: toMoney(ev.ticketPrice),
      totalSeats: ev.totalSeats,
      availableSeats: ev.availableSeats,
      confirmedBookingsCount: stats.confirmedBookingsCount,
      ticketsSold: stats.ticketsSold,
      revenue: stats.revenueDecimal.toFixed(2),
      _revenueSort: stats.revenueDecimal,
    };
  });

  const direction = sortOrder === 'asc' ? 1 : -1;
  combined.sort((a, b) => {
    if (sortBy === 'revenue') {
      return a._revenueSort.comparedTo(b._revenueSort) * direction;
    }
    if (sortBy === 'ticketsSold') {
      return (a.ticketsSold - b.ticketsSold) * direction;
    }
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name) * direction;
    }
    return (new Date(a.date).getTime() - new Date(b.date).getTime()) * direction;
  });

  const total = combined.length;
  const skip = (page - 1) * limit;
  const paginatedEvents = combined
    .slice(skip, skip + limit)
    .map(({ _revenueSort, ...item }) => item);

  return {
    summary: {
      totalEvents: total,
      totalTicketsSold,
      totalRevenue: totalRevenueDecimal.toFixed(2),
    },
    events: paginatedEvents,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getDashboardEvents({
  page,
  limit,
  upcoming,
  category,
  sortBy,
  sortOrder,
}) {
  const prisma = getPrismaClient();

  const where = {
    ...(upcoming ? { date: { gte: new Date() } } : {}),
    ...(category ? { category: { contains: category, mode: 'insensitive' } } : {}),
  };

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.event.count({ where }),
  ]);

  const eventIds = events.map((ev) => ev.id);

  const [confirmedGroups, cancelledGroups] =
    eventIds.length > 0
      ? await Promise.all([
          prisma.booking.groupBy({
            by: ['eventId'],
            where: { eventId: { in: eventIds }, status: 'CONFIRMED' },
            _count: { id: true },
            _sum: { tickets: true, totalPrice: true },
          }),
          prisma.booking.groupBy({
            by: ['eventId'],
            where: { eventId: { in: eventIds }, status: 'CANCELLED' },
            _count: { id: true },
          }),
        ])
      : [[], []];

  const confirmedMap = new Map(confirmedGroups.map((g) => [g.eventId, g]));
  const cancelledMap = new Map(cancelledGroups.map((g) => [g.eventId, g]));

  const enrichedEvents = events.map((ev) => {
    const conf = confirmedMap.get(ev.id);
    const canc = cancelledMap.get(ev.id);
    const bookedSeats = ev.totalSeats - ev.availableSeats;

    return {
      ...ev,
      ticketPrice: toMoney(ev.ticketPrice),
      bookedSeats,
      confirmedBookingsCount: conf?._count.id ?? 0,
      cancelledBookingsCount: canc?._count.id ?? 0,
      ticketsSold: conf?._sum.tickets ?? 0,
      revenue: toMoney(conf?._sum.totalPrice),
    };
  });

  return {
    events: enrichedEvents,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getAuditLogs({
  page,
  limit,
  action,
  entityType,
  actorId,
  startDate,
  endDate,
  sortOrder,
}) {
  const prisma = getPrismaClient();

  const where = {
    ...(action ? { action } : {}),
    ...(entityType ? { entityType } : {}),
    ...(actorId ? { actorId } : {}),
    ...(startDate || endDate
      ? {
          createdAt: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {}),
  };

  const skip = (page - 1) * limit;

  const [auditLogs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: sortOrder },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    auditLogs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}
