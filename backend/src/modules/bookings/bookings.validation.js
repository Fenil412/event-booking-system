import Decimal from 'decimal.js';
import { z } from 'zod';

export function calculateBookingTotal(unitPrice, tickets) {
  return new Decimal(String(unitPrice)).mul(tickets).toFixed(2);
}

export const eventIdParamSchema = z
  .object({
    id: z.string().uuid('Invalid event ID format'),
  })
  .strict();

export const bookingIdParamSchema = z
  .object({
    id: z.string().uuid('Invalid booking ID format'),
  })
  .strict();

export const bookEventSchema = z
  .object({
    tickets: z
      .number({ error: 'tickets must be a positive integer' })
      .int('tickets must be an integer')
      .min(1, 'Ticket quantity must be at least 1')
      .max(1000, 'Cannot book more than 1000 tickets in a single request'),
  })
  .strict();

export const listBookingsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(['CONFIRMED', 'CANCELLED']).optional(),
    eventId: z.string().uuid('Invalid eventId filter').optional(),
    userId: z.string().uuid('Invalid userId filter').optional(),
    sortBy: z.enum(['createdAt', 'bookedAt', 'totalPrice']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  })
  .strict();
