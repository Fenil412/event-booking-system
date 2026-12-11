import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password cannot exceed 128 characters')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(120, 'Name cannot exceed 120 characters'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address')
      .max(255, 'Email cannot exceed 255 characters'),
    password: passwordSchema,
    role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
    registrationKey: z
      .string()
      .trim()
      .min(1, 'Authorization key cannot be empty')
      .max(256, 'Authorization key is too long')
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const requestedRole = data.role ?? 'USER';

    if (requestedRole === 'USER' && data.registrationKey) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['registrationKey'],
        message: 'Authorization key is only valid for ADMIN or SUPER_ADMIN registration',
      });
    }

    if ((requestedRole === 'ADMIN' || requestedRole === 'SUPER_ADMIN') && !data.registrationKey) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['registrationKey'],
        message: 'Authorization key is required to register as ADMIN or SUPER_ADMIN',
      });
    }
  });

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address')
      .max(255),
    password: z.string().min(1, 'Password is required').max(128),
  })
  .strict();
