import pino from 'pino';
import env from './env.js';

export const REDACT_PATHS = [
  'password',
  'passwordHash',
  'newPassword',
  'currentPassword',
  'registrationKey',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'set-cookie',
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  '*.password',
  '*.passwordHash',
  '*.registrationKey',
  '*.token',
  '*.accessToken',
  '*.refreshToken',
  '*.serviceRoleKey',
  'SUPABASE_SERVICE_ROLE_KEY',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'ADMIN_REGISTRATION_KEY',
  'SUPER_ADMIN_REGISTRATION_KEY',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

const loggerOptions = {
  level: env.isTest ? 'silent' : env.LOG_LEVEL,
  redact: {
    paths: REDACT_PATHS,
    censor: '[REDACTED]',
  },
  base: {
    service: env.SERVICE_NAME,
    env: env.NODE_ENV,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
};

if (env.isDevelopment) {
  loggerOptions.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  };
}

const logger = pino(loggerOptions);

export default logger;
