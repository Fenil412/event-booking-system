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
