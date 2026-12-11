# Event Ticket Booking System — Backend

Production-quality REST API backend built with **Node.js (ES Modules)**, **Express.js**, **Supabase PostgreSQL**, **Prisma ORM**, **JWT (HTTP-only cookies)**, **Zod**, **Pino**, and **Jest + Supertest**.

## Completed Phases

- **Phase 1 — Project Initialization & Configuration**
  - ESM project setup (`"type": "module"`)
  - Modular folder structure (`src/config`, `src/modules`, `src/middlewares`, `src/utils`, `tests`, `prisma`, `docs`, `prompts`)
  - Validated environment loader (`src/config/env.js`) requiring all variables strictly from `backend/.env` with zero hardcoded defaults
  - Structured Pino logger with sensitive field redaction (`src/config/logger.js`)
  - Centralized error handling, 404 handler, Helmet, CORS, payload size limits, and `GET /api/health`

- **Phase 2 — PostgreSQL & Prisma Database Design (Supabase Ready)**
  - `prisma.config.js` + `prisma/schema.prisma` defining `User`, `Event`, `Booking`, `RefreshToken`, and `AuditLog` models with `Decimal(12, 2)` monetary columns, foreign keys, cascade/restrict policies, and indexes
  - Initial PostgreSQL migration (`prisma/migrations/20261210000001_init/migration.sql`) including database-level `CHECK` constraints
  - `src/config/database.js` using `PrismaClient` with `@prisma/adapter-pg` and `pg.Pool` (automatic SSL handling for Supabase PostgreSQL)
  - Idempotent Super Admin seed script (`prisma/seed.js`) using `SEED_SUPER_ADMIN_*` from `.env`

- **Phase 3 — Authentication, Authorization & Security Hardening**
  - JWT access + refresh tokens (`src/utils/jwt.js`) stored exclusively in `HttpOnly` cookies (`src/utils/cookie.js`)
  - Refresh token rotation, SHA-256 hashed refresh token storage in PostgreSQL, logout revocation, and reuse detection
  - Double-submit cookie CSRF protection (`src/middlewares/csrf.js`), rate limiting (`src/middlewares/rateLimiter.js`), Zod validation (`src/middlewares/validate.js`)
  - Database-verified `authenticate` and RBAC `authorize` middlewares (`src/middlewares/authenticate.js`, `src/middlewares/authorize.js`)
  - Auth endpoints: `GET /api/auth/csrf-token`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`

- **Phase 4 — User & Role Management**
  - Profile management (`GET /api/users/me`, `PUT /api/users/me`) rejecting forbidden fields (`role`, `isActive`) and duplicate emails
  - Admin user directory (`GET /api/admin/users`, `GET /api/admin/users/:id`) with pagination, search, filtering, and sorting
  - Super Admin user/role governance (`POST /api/admin/users`, `PATCH /api/admin/users/:id/status`, `PATCH /api/admin/users/:id/role`) with self-lockout prevention, refresh token revocation on deactivation, and atomic `AuditLog` entries

- **Phase 5 — Event CRUD & Search APIs**
  - Event management (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats`) restricted to `ADMIN` and `SUPER_ADMIN` with unique `eventCode`, future date check, `Decimal(12, 2)` pricing, seat invariants, and booking-safe deletion
  - Public browsing & search (`GET /api/events`, `GET /api/events/search`, `GET /api/events/:id`) supporting filtering by `q`, `name`, `venue`, `category`, date range, price range, pagination, and sorting

- **Phase 6 — Ticket Booking & Concurrent Booking Protection**
  - Atomic ticket booking (`POST /api/events/:id/book`) using PostgreSQL transactions (`READ COMMITTED`), `SELECT ... FOR UPDATE` row-level locks, conditional atomic seat updates (`available_seats >= tickets`), bounded serialization/deadlock retries, and exact `Decimal` pricing saved at booking time
  - Booking history & ownership checks (`GET /api/bookings/me`, `GET /api/bookings/:id`, `GET /api/admin/bookings`)

- **Phase 7 — Booking Cancellation**
  - Transactional cancellation (`POST /api/bookings/:id/cancel`) enforcing strict owner-only access (including blocking admins from cancelling others' bookings), pre-event cutoff checks, double-cancellation prevention (`409`), and atomic seat restoration with `AuditLog` tracking

- **Phase 8 — Admin Dashboard & Audit Logs**
  - Admin analytics (`GET /api/admin/dashboard/stats`, `GET /api/admin/dashboard/revenue`, `GET /api/admin/dashboard/events`) restricted to `ADMIN` and `SUPER_ADMIN` with exact `Decimal` revenue totals (excluding cancelled bookings)
  - Administrative activity log viewer (`GET /api/admin/audit-logs`) restricted strictly to `SUPER_ADMIN` with pagination, action/entity/actor, and date range filtering

- **Phase 9 — Security Hardening & Error Handling**
  - Recursive input sanitization (`src/middlewares/sanitize.js`) stripping prototype pollution keys (`__proto__`, `constructor`, `prototype`) and null bytes
  - Hardened centralized error handler (`src/middlewares/errorHandler.js`) normalizing Prisma/Zod/CORS/payload/JSON errors without leaking DB internals or stack traces in production
  - Verified Helmet headers, strict CORS preflight/origin rejection, payload limits, and Pino secret redaction

- **Phase 11 — Swagger / OpenAPI Documentation**
  - OpenAPI 3.0.3 specification (`docs/openapi.js`) documenting all 25 endpoints, cookie-based JWT auth, CSRF header requirements, role permissions, schemas, and error responses
  - Interactive Swagger UI served at `/api-docs` and raw specification at `/api-docs.json`

## Connecting Supabase via Prisma ORM

Set your Supabase PostgreSQL URLs in `backend/.env`:
- `DATABASE_URL`: Supabase **Transaction Pooler** URL (port `6543`, `?pgbouncer=true`)
- `DIRECT_URL`: Supabase **Direct / Session** URL (port `5432`, used by Prisma migrations)
- `TEST_DATABASE_URL`: Dedicated test database URL

## Running & Database Commands

```bash
cd backend
cp .env.example .env

# Generate Prisma client
npm run prisma:generate

# Apply migrations to Supabase / PostgreSQL
npm run prisma:deploy

# Seed initial SUPER_ADMIN
npm run prisma:seed

# Start development server
npm run dev

# Run Jest + Supertest suite
npm test
```
