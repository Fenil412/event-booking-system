import Decimal from 'decimal.js';
import { z } from 'zod';

function parseMoneyString(value, ctx, fieldName) {
  try {
    const str = typeof value === 'number' ? String(value) : String(value).trim();
    if (!/^\d+(\.\d{1,2})?$/.test(str)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${fieldName} must be a non-negative decimal with up to 2 decimal places`,
      });
      return z.NEVER;
    }

    const dec = new Decimal(str);
    if (dec.isNegative()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${fieldName} cannot be negative`,
      });
      return z.NEVER;
    }

    return dec.toFixed(2);
  } catch {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `${fieldName} must be a valid decimal amount`,
    });
    return z.NEVER;
  }
}

const ticketPriceSchema = z
  .union([z.string(), z.number()])
  .transform((val, ctx) => parseMoneyString(val, ctx, 'ticketPrice'));

const optionalPriceFilterSchema = z
  .union([z.string(), z.number()])
  .transform((val, ctx) => parseMoneyString(val, ctx, 'price'))
  .optional();

const futureIsoDateSchema = z
  .string()
  .datetime({ offset: true, message: 'date must be a valid ISO 8601 datetime' })
  .transform((val) => new Date(val))
  .refine((date) => date.getTime() > Date.now(), {
    message: 'Event date must be in the future',
  });

const nonNegativeIntSchema = z.preprocess((val) => {
  if (typeof val === 'string' && /^\d+$/.test(val.trim())) {
    return Number(val.trim());
  }
  return val;
}, z.number().int('Seat count must be an integer').min(0, 'Seat count must be a non-negative integer').max(1000000));

const optionalImageUrlSchema = z.union([
  z.string().trim().url('imageUrl must be a valid URL').max(2048),
  z.literal('').transform(() => undefined),
]).optional();

const booleanFlagSchema = z
  .union([z.boolean(), z.enum(['true', 'false'])])
  .transform((v) => (typeof v === 'boolean' ? v : v === 'true'));

export const eventIdParamSchema = z
  .object({
    id: z.string().uuid('Invalid event ID format'),
  })
  .strict();

export const createEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .toUpperCase()
      .min(2, 'eventCode must be at least 2 characters')
      .max(50, 'eventCode cannot exceed 50 characters')
      .regex(/^[A-Z0-9_-]+$/, 'eventCode may only contain letters, numbers, hyphens, and underscores'),
    name: z
      .string()
      .trim()
      .min(2, 'name must be at least 2 characters')
      .max(200, 'name cannot exceed 200 characters'),
    description: z
      .string()
      .trim()
      .min(3, 'description must be at least 3 characters')
      .max(5000, 'description cannot exceed 5000 characters'),
    venue: z
      .string()
      .trim()
      .min(2, 'venue must be at least 2 characters')
      .max(200, 'venue cannot exceed 200 characters'),
    category: z
      .string()
      .trim()
      .min(2, 'category must be at least 2 characters')
      .max(100, 'category cannot exceed 100 characters'),
    date: futureIsoDateSchema,
    ticketPrice: ticketPriceSchema,
    totalSeats: nonNegativeIntSchema,
    availableSeats: nonNegativeIntSchema.optional(),
    imageUrl: optionalImageUrlSchema,
  })
  .strict()
  .transform((data, ctx) => {
    const availableSeats =
      data.availableSeats !== undefined ? data.availableSeats : data.totalSeats;

    if (availableSeats > data.totalSeats) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['availableSeats'],
        message: 'availableSeats cannot exceed totalSeats',
      });
      return z.NEVER;
    }

    return {
      ...data,
      availableSeats,
    };
  });

export const updateEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .toUpperCase()
      .min(2)
      .max(50)
      .regex(/^[A-Z0-9_-]+$/)
      .optional(),
    name: z.string().trim().min(2).max(200).optional(),
    description: z.string().trim().min(3).max(5000).optional(),
    venue: z.string().trim().min(2).max(200).optional(),
    category: z.string().trim().min(2).max(100).optional(),
    date: futureIsoDateSchema.optional(),
    ticketPrice: ticketPriceSchema.optional(),
    totalSeats: nonNegativeIntSchema.optional(),
    imageUrl: optionalImageUrlSchema.nullable(),
    removeImage: booleanFlagSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one event field must be provided for update',
  });

export const addSeatsSchema = z
  .object({
    seats: z
      .number()
      .int('seats must be an integer')
      .min(1, 'seats must be at least 1')
      .max(100000, 'seats cannot exceed 100000 per operation'),
  })
  .strict();

const baseEventListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(['date', 'ticketPrice', 'name', 'createdAt', 'availableSeats'])
    .default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  upcoming: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const listEventsQuerySchema = baseEventListSchema.strict();

export const searchEventsQuerySchema = baseEventListSchema
  .extend({
    q: z.string().trim().min(1).max(200).optional(),
    name: z.string().trim().min(1).max(200).optional(),
    venue: z.string().trim().min(1).max(200).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    startDate: z
      .string()
      .datetime({ offset: true })
      .transform((val) => new Date(val))
      .optional(),
    endDate: z
      .string()
      .datetime({ offset: true })
      .transform((val) => new Date(val))
      .optional(),
    minPrice: optionalPriceFilterSchema,
    maxPrice: optionalPriceFilterSchema,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['startDate'],
        message: 'startDate cannot be after endDate',
      });
    }

    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      new Decimal(data.minPrice).gt(new Decimal(data.maxPrice))
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minPrice'],
        message: 'minPrice cannot exceed maxPrice',
      });
    }
  });
