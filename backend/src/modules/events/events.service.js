import Decimal from 'decimal.js';
import {
  deleteCloudinaryAsset,
  isCloudinaryConfigured,
  uploadImageBuffer,
} from '../../config/cloudinary.js';
import { getPrismaClient } from '../../config/database.js';
import logger from '../../config/logger.js';
import ApiError from '../../utils/ApiError.js';

export function serializeEvent(event) {
  return {
    ...event,
    ticketPrice: new Decimal(event.ticketPrice.toString()).toFixed(2),
  };
}

export async function createEvent(actorId, data, file = null) {
  const prisma = getPrismaClient();

  const existing = await prisma.event.findUnique({
    where: { eventCode: data.eventCode },
    select: { id: true },
  });

  if (existing) {
    throw new ApiError(409, 'An event with this eventCode already exists');
  }

  let uploadedAsset = null;
  if (file?.buffer) {
    if (!isCloudinaryConfigured()) {
      throw new ApiError(
        503,
        'Cloudinary image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
      );
    }
    uploadedAsset = await uploadImageBuffer(file.buffer);
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const event = await tx.event.create({
        data: {
          eventCode: data.eventCode,
          name: data.name,
          description: data.description,
          venue: data.venue,
          category: data.category,
          date: data.date,
          ticketPrice: data.ticketPrice,
          totalSeats: data.totalSeats,
          availableSeats: data.availableSeats,
          imageUrl: uploadedAsset?.imageUrl || data.imageUrl || null,
          imagePublicId: uploadedAsset?.imagePublicId || null,
          createdById: actorId,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId,
          action: 'EVENT_CREATED',
          entityType: 'Event',
          entityId: event.id,
          metadata: {
            eventCode: event.eventCode,
            totalSeats: event.totalSeats,
            hasCloudinaryImage: Boolean(uploadedAsset),
          },
        },
      });

      return event;
    });

    logger.info(
      { actorId, eventId: created.id, eventCode: created.eventCode },
      'Event created'
    );

    return serializeEvent(created);
  } catch (error) {
    if (uploadedAsset?.imagePublicId) {
      await deleteCloudinaryAsset(uploadedAsset.imagePublicId);
    }
    if (error?.code === 'P2002') {
      throw new ApiError(409, 'An event with this eventCode already exists');
    }
    throw error;
  }
}

export async function listEvents({ page, limit, sortBy, sortOrder, upcoming }) {
  const prisma = getPrismaClient();
  const where = upcoming ? { date: { gte: new Date() } } : {};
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

  return {
    events: events.map(serializeEvent),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function searchEvents({
  page,
  limit,
  sortBy,
  sortOrder,
  upcoming,
  q,
  name,
  venue,
  category,
  startDate,
  endDate,
  minPrice,
  maxPrice,
}) {
  const prisma = getPrismaClient();
  const andConditions = [];

  if (q) {
    andConditions.push({
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { venue: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { eventCode: { contains: q, mode: 'insensitive' } },
      ],
    });
  }

  if (name) {
    andConditions.push({ name: { contains: name, mode: 'insensitive' } });
  }

  if (venue) {
    andConditions.push({ venue: { contains: venue, mode: 'insensitive' } });
  }

  if (category) {
    andConditions.push({ category: { contains: category, mode: 'insensitive' } });
  }

  if (upcoming) {
    andConditions.push({ date: { gte: new Date() } });
  }

  if (startDate || endDate) {
    andConditions.push({
      date: {
        ...(startDate ? { gte: startDate } : {}),
        ...(endDate ? { lte: endDate } : {}),
      },
    });
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    andConditions.push({
      ticketPrice: {
        ...(minPrice !== undefined ? { gte: minPrice } : {}),
        ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
      },
    });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};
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

  return {
    events: events.map(serializeEvent),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getEventById(eventId) {
  const prisma = getPrismaClient();
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new ApiError(404, 'Event not found');
  }

  return serializeEvent(event);
}

export async function updateEvent(actorId, eventId, updates, file = null) {
  const prisma = getPrismaClient();

  const existing = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!existing) {
    throw new ApiError(404, 'Event not found');
  }

  if (updates.eventCode && updates.eventCode !== existing.eventCode) {
    const duplicate = await prisma.event.findUnique({
      where: { eventCode: updates.eventCode },
      select: { id: true },
    });

    if (duplicate) {
      throw new ApiError(409, 'An event with this eventCode already exists');
    }
  }

  let nextAvailableSeats;
  if (updates.totalSeats !== undefined) {
    const bookedSeats = existing.totalSeats - existing.availableSeats;
    if (updates.totalSeats < bookedSeats) {
      throw new ApiError(
        400,
        `Cannot reduce totalSeats below already booked seats (${bookedSeats})`
      );
    }
    nextAvailableSeats = updates.totalSeats - bookedSeats;
  }

  const { removeImage, ...cleanUpdates } = updates;
  let uploadedAsset = null;

  if (file?.buffer) {
    if (!isCloudinaryConfigured()) {
      throw new ApiError(
        503,
        'Cloudinary image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
      );
    }
    uploadedAsset = await uploadImageBuffer(file.buffer);
  }

  const imageUpdateData = uploadedAsset
    ? {
        imageUrl: uploadedAsset.imageUrl,
        imagePublicId: uploadedAsset.imagePublicId,
      }
    : removeImage
      ? {
          imageUrl: null,
          imagePublicId: null,
        }
      : {};

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const event = await tx.event.update({
        where: { id: eventId },
        data: {
          ...cleanUpdates,
          ...imageUpdateData,
          ...(nextAvailableSeats !== undefined
            ? { availableSeats: nextAvailableSeats }
            : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          actorId,
          action: 'EVENT_UPDATED',
          entityType: 'Event',
          entityId: eventId,
          metadata: {
            updatedFields: Object.keys(updates),
          },
        },
      });

      return event;
    });

    if (
      existing.imagePublicId &&
      (uploadedAsset || removeImage) &&
      existing.imagePublicId !== uploadedAsset?.imagePublicId
    ) {
      await deleteCloudinaryAsset(existing.imagePublicId);
    }

    logger.info({ actorId, eventId }, 'Event updated');
    return serializeEvent(updated);
  } catch (error) {
    if (uploadedAsset?.imagePublicId) {
      await deleteCloudinaryAsset(uploadedAsset.imagePublicId);
    }
    if (error?.code === 'P2002') {
      throw new ApiError(409, 'An event with this eventCode already exists');
    }
    throw error;
  }
}

export async function deleteEvent(actorId, eventId) {
  const prisma = getPrismaClient();

  const existing = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      _count: {
        select: { bookings: true },
      },
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Event not found');
  }

  if (existing._count.bookings > 0) {
    throw new ApiError(409, 'Cannot delete an event that has existing bookings');
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.event.delete({
        where: { id: eventId },
      });

      await tx.auditLog.create({
        data: {
          actorId,
          action: 'EVENT_DELETED',
          entityType: 'Event',
          entityId: eventId,
          metadata: { eventCode: existing.eventCode },
        },
      });
    });

    if (existing.imagePublicId) {
      await deleteCloudinaryAsset(existing.imagePublicId);
    }

    logger.info({ actorId, eventId, eventCode: existing.eventCode }, 'Event deleted');
  } catch (error) {
    if (error?.code === 'P2003') {
      throw new ApiError(409, 'Cannot delete an event that has existing bookings');
    }
    throw error;
  }
}

export async function addEventSeats(actorId, eventId, seats) {
  const prisma = getPrismaClient();

  const existing = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true },
  });

  if (!existing) {
    throw new ApiError(404, 'Event not found');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const event = await tx.event.update({
      where: { id: eventId },
      data: {
        totalSeats: { increment: seats },
        availableSeats: { increment: seats },
      },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: 'EVENT_SEATS_ADDED',
        entityType: 'Event',
        entityId: eventId,
        metadata: {
          seatsAdded: seats,
          totalSeats: event.totalSeats,
          availableSeats: event.availableSeats,
        },
      },
    });

    return event;
  });

  logger.info({ actorId, eventId, seatsAdded: seats }, 'Event seats added');
  return serializeEvent(updated);
}
