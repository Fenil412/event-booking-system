import { z } from 'zod';

const optionalDateRangeFields = {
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
};

function validateDateRange(data, ctx) {
  if (data.startDate && data.endDate && data.startDate > data.endDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['startDate'],
      message: 'startDate cannot be after endDate',
    });
  }
}

export const dashboardRevenueQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z.enum(['revenue', 'ticketsSold', 'date', 'name']).default('revenue'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    ...optionalDateRangeFields,
  })
  .strict()
  .superRefine(validateDateRange);

export const dashboardEventsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    upcoming: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
    category: z.string().trim().min(1).max(100).optional(),
    sortBy: z
      .enum(['date', 'availableSeats', 'totalSeats', 'createdAt', 'name'])
      .default('date'),
    sortOrder: z.enum(['asc', 'desc']).default('asc'),
  })
  .strict();

export const auditLogsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    action: z.string().trim().min(1).max(100).optional(),
    entityType: z.string().trim().min(1).max(100).optional(),
    actorId: z.string().uuid('Invalid actorId UUID').optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    ...optionalDateRangeFields,
  })
  .strict()
  .superRefine(validateDateRange);
