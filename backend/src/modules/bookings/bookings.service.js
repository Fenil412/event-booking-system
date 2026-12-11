import { Prisma } from '@prisma/client';
import Decimal from 'decimal.js';
import { getPrismaClient } from '../../config/database.js';
import logger from '../../config/logger.js';
import ApiError from '../../utils/ApiError.js';
import { serializeEvent } from '../events/events.service.js';
import { calculateBookingTotal } from './bookings.validation.js';

const TRANSIENT_PG_CODES = new Set(['P2034', '40001', '40P01']);

function isTransientTransactionError(error) {
  const code = error?.code || error?.meta?.driverAdapterError?.cause?.originalCode;
  return TRANSIENT_PG_CODES.has(code);
}

export async function withTransactionRetry(operation, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (isTransientTransactionError(error) && attempt < maxRetries) {
        const delayMs = 15 + Math.floor(Math.random() * 30) * attempt;
        logger.warn(
          { attempt, maxRetries, delayMs },
          'Transient transaction conflict detected; retrying'
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw error;
    }
  }
}

export function serializeBooking(booking) {
  return {
    ...booking,
    unitPrice: new Decimal(booking.unitPrice.toString()).toFixed(2),
    totalPrice: new Decimal(booking.totalPrice.toString()).toFixed(2),
    ...(booking.event ? { event: serializeEvent(booking.event) } : {}),
  };
}

const BOOKING_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
};

export async function bookTickets(userId, eventId, tickets) {
  const prisma = getPrismaClient();

  const booking = await withTransactionRetry(() =>
    prisma.$transaction(
      async (tx) => {
        const lockedEvents = await tx.$queryRaw`
          SELECT
            id,
            date,
            ticket_price AS "ticketPrice",
            total_seats AS "totalSeats",
            available_seats AS "availableSeats"
          FROM events
          WHERE id = ${eventId}::uuid
          FOR UPDATE
        `;

        if (!lockedEvents || lockedEvents.length === 0) {
          throw new ApiError(404, 'Event not found');
        }

        const event = lockedEvents[0];

        if (new Date(event.date).getTime() <= Date.now()) {
          throw new ApiError(400, 'Cannot book tickets for a past event');
        }

        if (event.availableSeats < tickets) {
          throw new ApiError(
            409,
            `Insufficient seats available. Requested ${tickets}, available ${event.availableSeats}`
          );
        }

        const updatedRows = await tx.$executeRaw`
          UPDATE events
          SET available_seats = available_seats - ${tickets}, updated_at = NOW()
          WHERE id = ${eventId}::uuid AND available_seats >= ${tickets}
        `;

        if (updatedRows !== 1) {
          throw new ApiError(409, 'Insufficient seats available');
        }

        const unitPrice = new Decimal(event.ticketPrice.toString()).toFixed(2);
        const totalPrice = calculateBookingTotal(unitPrice, tickets);

        const createdBooking = await tx.booking.create({
          data: {
            userId,
            eventId,
            tickets,
            unitPrice,
            totalPrice,
            status: 'CONFIRMED',
          },
          include: {
            event: true,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: userId,
            action: 'BOOKING_CREATED',
            entityType: 'Booking',
            entityId: createdBooking.id,
            metadata: {
              eventId,
              tickets,
              unitPrice,
              totalPrice,
            },
          },
        });

        return createdBooking;
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        maxWait: 5000,
        timeout: 10000,
      }
    )
  );

  logger.info(
    {
      userId,
      eventId,
      bookingId: booking.id,
      tickets,
      totalPrice: booking.totalPrice.toString(),
    },
    'Tickets booked successfully'
  );

  return serializeBooking(booking);
}

export async function getMyBookings(userId, { page, limit, status, sortBy, sortOrder }) {
  const prisma = getPrismaClient();
  const where = {
    userId,
    ...(status ? { status } : {}),
  };

  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: { event: true },
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.booking.count({ where }),
  ]);

  return {
    bookings: bookings.map(serializeBooking),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getAllBookings({
  page,
  limit,
  status,
  eventId,
  userId,
  sortBy,
  sortOrder,
}) {
  const prisma = getPrismaClient();
  const where = {
    ...(status ? { status } : {}),
    ...(eventId ? { eventId } : {}),
    ...(userId ? { userId } : {}),
  };

  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        event: true,
        user: { select: BOOKING_USER_SELECT },
      },
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.booking.count({ where }),
  ]);

  return {
    bookings: bookings.map(serializeBooking),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getBookingById(requestor, bookingId) {
  const prisma = getPrismaClient();

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      event: true,
      user: { select: BOOKING_USER_SELECT },
    },
  });

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(requestor.role);
  if (booking.userId !== requestor.id && !isAdmin) {
    throw new ApiError(403, 'You do not have permission to view this booking');
  }

  return serializeBooking(booking);
}

export async function cancelBooking(userId, bookingId) {
  const prisma = getPrismaClient();

  const cancelledBooking = await withTransactionRetry(() =>
    prisma.$transaction(
      async (tx) => {
        const lockedBookings = await tx.$queryRaw`
          SELECT
            id,
            user_id AS "userId",
            event_id AS "eventId",
            tickets,
            status
          FROM bookings
          WHERE id = ${bookingId}::uuid
          FOR UPDATE
        `;

        if (!lockedBookings || lockedBookings.length === 0) {
          throw new ApiError(404, 'Booking not found');
        }

        const booking = lockedBookings[0];

        if (booking.userId !== userId) {
          throw new ApiError(403, 'You can only cancel your own bookings');
        }

        if (booking.status === 'CANCELLED') {
          throw new ApiError(409, 'Booking is already cancelled');
        }

        const lockedEvents = await tx.$queryRaw`
          SELECT
            id,
            date,
            total_seats AS "totalSeats",
            available_seats AS "availableSeats"
          FROM events
          WHERE id = ${booking.eventId}::uuid
          FOR UPDATE
        `;

        if (!lockedEvents || lockedEvents.length === 0) {
          throw new ApiError(404, 'Associated event not found');
        }

        const event = lockedEvents[0];

        if (new Date(event.date).getTime() <= Date.now()) {
          throw new ApiError(400, 'Cannot cancel booking after the event has started');
        }

        const updatedBookingCount = await tx.$executeRaw`
          UPDATE bookings
          SET status = 'CANCELLED', cancelled_at = NOW(), updated_at = NOW()
          WHERE id = ${bookingId}::uuid AND status = 'CONFIRMED'
        `;

        if (updatedBookingCount !== 1) {
          throw new ApiError(409, 'Booking is already cancelled');
        }

        const restoredEventCount = await tx.$executeRaw`
          UPDATE events
          SET available_seats = available_seats + ${booking.tickets}, updated_at = NOW()
          WHERE id = ${booking.eventId}::uuid
            AND available_seats + ${booking.tickets} <= total_seats
        `;

        if (restoredEventCount !== 1) {
          throw new ApiError(409, 'Failed to restore seats cleanly');
        }

        await tx.auditLog.create({
          data: {
            actorId: userId,
            action: 'BOOKING_CANCELLED',
            entityType: 'Booking',
            entityId: bookingId,
            metadata: {
              eventId: booking.eventId,
              ticketsRestored: booking.tickets,
            },
          },
        });

        return tx.booking.findUnique({
          where: { id: bookingId },
          include: { event: true },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        maxWait: 5000,
        timeout: 10000,
      }
    )
  );

  logger.info(
    {
      userId,
      bookingId,
      eventId: cancelledBooking.eventId,
      ticketsRestored: cancelledBooking.tickets,
    },
    'Booking cancelled and seats restored'
  );

  return serializeBooking(cancelledBooking);
}
