import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import openApiSpec from '../docs/openapi.js';
import { checkDatabaseHealth } from './config/database.js';
import env from './config/env.js';
import logger from './config/logger.js';
import csrfProtection from './middlewares/csrf.js';
import errorHandler from './middlewares/errorHandler.js';
import notFound from './middlewares/notFound.js';
import { apiRateLimiter } from './middlewares/rateLimiter.js';
import sanitizeInput from './middlewares/sanitize.js';
import adminRoutes from './modules/admin/admin.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import {
  adminBookingRouter,
  bookingRouter,
  eventBookingRouter,
} from './modules/bookings/bookings.routes.js';
import eventRoutes from './modules/events/events.routes.js';
import { adminUserRouter, userRouter } from './modules/users/users.routes.js';
import ApiResponse from './utils/ApiResponse.js';
import asyncHandler from './utils/asyncHandler.js';

const app = express();

app.set('trust proxy', env.TRUST_PROXY);
app.disable('x-powered-by');

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    frameguard: { action: 'deny' },
    strictTransportSecurity: {
      maxAge: 31536000,
      includeSubDomains: true,
    },
  })
);

app.use(
  cors((req, callback) => {
    const requestOrigin = req.get('Origin');
    const serverHost = req.get('Host');
    let isSameOrigin = false;

    if (requestOrigin && serverHost) {
      try {
        const parsedOrigin = new URL(requestOrigin);
        isSameOrigin =
          parsedOrigin.host === serverHost &&
          parsedOrigin.protocol === `${req.protocol}:`;
      } catch {
        isSameOrigin = false;
      }
    }

    if (
      !requestOrigin ||
      isSameOrigin ||
      env.allowedOrigins.includes(requestOrigin)
    ) {
      callback(null, {
        origin: true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
        exposedHeaders: ['X-CSRF-Token'],
      });
      return;
    }

    callback(new Error('Origin not allowed by CORS'));
  })
);

if (!env.isTest) {
  app.use(
    pinoHttp({
      logger,
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    })
  );
}

app.use(express.json({ limit: env.REQUEST_BODY_LIMIT }));
app.use(express.urlencoded({ extended: true, limit: env.REQUEST_BODY_LIMIT }));
app.use(sanitizeInput);
app.use(cookieParser());

app.get('/api-docs.json', (_req, res) => {
  res.status(200).json(openApiSpec);
});

app.use(
  '/api-docs',
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
      },
    },
  }),
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: 'Event Ticket Booking System API Docs',
    customJsStr: `window.__CSRF_COOKIE_NAME__ = ${JSON.stringify(env.CSRF_COOKIE_NAME)};`,
    swaggerOptions: {
      withCredentials: true,
      requestInterceptor: (req) => {
        const method = (req.method || 'GET').toUpperCase();
        if (
          !['GET', 'HEAD', 'OPTIONS'].includes(method) &&
          typeof document !== 'undefined'
        ) {
          const cookieName = window.__CSRF_COOKIE_NAME__ || 'csrfToken';
          const match = document.cookie
            .split('; ')
            .find((row) => row.startsWith(`${cookieName}=`));
          if (match && !req.headers['X-CSRF-Token'] && !req.headers['x-csrf-token']) {
            req.headers['X-CSRF-Token'] = decodeURIComponent(
              match.slice(cookieName.length + 1)
            );
          }
        }
        return req;
      },
    },
  })
);

app.use('/api', apiRateLimiter);
app.use('/api', (req, res, next) => {
  if (req.path === '/auth/login' || req.path === '/auth/register') {
    next();
    return;
  }
  csrfProtection(req, res, next);
});
app.use('/api/auth', authRoutes);
app.use('/api/users', userRouter);
app.use('/api/admin/users', adminUserRouter);
app.use('/api/events', eventRoutes);
app.use('/api/events', eventBookingRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/admin/bookings', adminBookingRouter);
app.use('/api/admin', adminRoutes);

app.get(
  '/api/health',
  asyncHandler(async (_req, res) => {
    let database = { status: 'uninitialized', supabaseConfigured: false };

    try {
      database = await checkDatabaseHealth();
    } catch (error) {
      logger.warn({ err: error }, 'Database health check failed');
      database = {
        status: 'disconnected',
        orm: 'prisma',
        supabaseHosted: Boolean(
          env.DATABASE_URL.includes('supabase.co') ||
            env.DATABASE_URL.includes('supabase.com')
        ),
      };
    }

    const response = new ApiResponse(200, 'Service is healthy', {
      status: 'ok',
      environment: env.NODE_ENV,
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database,
    });

    return res.status(response.statusCode).json(response.toJSON());
  })
);

app.use(notFound);
app.use(errorHandler);

export default app;
