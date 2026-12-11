import { z } from 'zod';

export function buildAuthSchemas(t) {
  const emailSchema = z
    .string()
    .trim()
    .email(t('auth:validation.invalidEmail'));

  const passwordSchema = z
    .string()
    .min(8, t('auth:validation.passwordMin'))
    .regex(/[a-z]/, t('auth:validation.passwordLower'))
    .regex(/[A-Z]/, t('auth:validation.passwordUpper'))
    .regex(/[0-9]/, t('auth:validation.passwordDigit'));

  const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, t('auth:validation.passwordRequired')),
    rememberMe: z.boolean().optional(),
  });

  const registerSchema = z
    .object({
      name: z.string().trim().min(2, t('auth:validation.nameMin')).max(120),
      email: emailSchema,
      password: passwordSchema,
      confirmPassword: z.string().min(1, t('auth:validation.confirmRequired')),
      role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).default('USER'),
      registrationKey: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirmPassword'],
          message: t('auth:validation.passwordMismatch'),
        });
      }
      if (
        (data.role === 'ADMIN' || data.role === 'SUPER_ADMIN') &&
        !data.registrationKey?.trim()
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['registrationKey'],
          message: t('auth:validation.registrationKeyRequired'),
        });
      }
    });

  return { loginSchema, registerSchema };
}

export function buildProfileSchema(t) {
  return z.object({
    name: z.string().trim().min(2, t('auth:validation.nameMin')).max(120),
    email: z.string().trim().email(t('auth:validation.invalidEmail')),
  });
}

export function buildEventFormSchema(t, { isEdit = false } = {}) {
  return z.object({
    eventCode: z
      .string()
      .trim()
      .toUpperCase()
      .min(2, t('events:validation.codeMin'))
      .max(50)
      .regex(/^[A-Z0-9_-]+$/, t('events:validation.codeFormat')),
    name: z.string().trim().min(2, t('events:validation.nameMin')).max(200),
    description: z.string().trim().min(3, t('events:validation.descriptionMin')).max(5000),
    venue: z.string().trim().min(2, t('events:validation.venueMin')).max(200),
    category: z.string().trim().min(2, t('events:validation.categoryMin')).max(100),
    date: z
      .string()
      .min(1, t('events:validation.dateRequired'))
      .refine((val) => isEdit || new Date(val).getTime() > Date.now(), {
        message: t('events:validation.dateFuture'),
      }),
    ticketPrice: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, t('events:validation.priceInvalid')),
    totalSeats: z.coerce.number().int().min(0, t('events:validation.seatsInvalid')),
  });
}

export function buildCreateUserSchema(t) {
  return z.object({
    name: z.string().trim().min(2, t('auth:validation.nameMin')).max(120),
    email: z.string().trim().email(t('auth:validation.invalidEmail')),
    password: z
      .string()
      .min(8, t('auth:validation.passwordMin'))
      .regex(/[a-z]/, t('auth:validation.passwordLower'))
      .regex(/[A-Z]/, t('auth:validation.passwordUpper'))
      .regex(/[0-9]/, t('auth:validation.passwordDigit')),
    role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']),
  });
}
