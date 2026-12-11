# Event Ticket Booking System — Backend API

Production-grade REST API backend for an Event Ticket Booking System built strictly in **JavaScript (ES Modules)** with **Node.js**, **Express 5**, **PostgreSQL (Supabase)**, **Prisma ORM 7**, **HTTP-only JWT cookies**, **Zod**, **Pino**, **Swagger/OpenAPI**, and **Jest + Supertest** following **Test-Driven Development (TDD)**.

---

## Tech Stack

- **Runtime & Language:** Node.js (`v24+`), JavaScript (ES Modules, `"type": "module"`)
- **Framework:** Express `^5.3.0`
- **Database & ORM:** PostgreSQL (Supabase) + Prisma `7.10.1` (`@prisma/adapter-pg` + `pg`)
- **Auth & Security:** `jsonwebtoken`, `bcrypt` (12 rounds), HTTP-only cookies, `helmet`, `cors`, `express-rate-limit`, double-submit CSRF (`X-CSRF-Token`), prototype-pollution sanitization
- **Validation & Monetary Math:** `zod` (`.strict()` schemas), `decimal.js` (`Decimal(12, 2)`, zero floating-point arithmetic)
- **Logging & Docs:** `pino`, `pino-http`, `swagger-ui-express` (OpenAPI 3.0.3)
- **Testing:** `jest`, `supertest`

---

## Project Structure

```text
backend/
├── prisma/
│   ├── migrations/
│   │   ├── 20261210000001_init/migration.sql
│   │   └── migration_lock.toml
│   ├── apply-constraints.js
│   ├── schema.prisma
│   └── seed.js
├── src/
│   ├── config/
│   │   ├── database.js
│   │   ├── env.js
│   │   └── logger.js
│   ├── middlewares/
│   │   ├── authenticate.js
│   │   ├── authorize.js
│   │   ├── csrf.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── rateLimiter.js
│   │   ├── sanitize.js
│   │   └── validate.js
│   ├── modules/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── bookings/
│   │   ├── events/
│   │   └── users/
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── asyncHandler.js
│   │   ├── cookie.js
│   │   └── jwt.js
│   ├── app.js
│   └── server.js
├── tests/
│   ├── admin/
│   ├── auth/
│   ├── bookings/
│   ├── docs/
│   ├── events/
│   ├── security/
│   ├── users/
│   ├── core.test.js
│   ├── database.test.js
│   └── health.test.js
├── docs/
│   └── openapi.js
├── prompts/
│   └── ai-session-history.md
├── .env.example
├── .gitignore
├── jest.config.js
├── package.json
├── prisma.config.js
└── README.md
```

---

## Setup & Installation

### 1. Install Dependencies

```powershell
cd backend
npm install
```

### 2. Configure Environment Variables & `.gitignore`

All backend configuration is loaded strictly from `backend/.env` (with zero hardcoded defaults in application code).
Both root `.gitignore` and `backend/.gitignore` ignore `.env`, `.env.*` (except `.env.example`), `node_modules/`, `coverage/`, `logs/`, `*.log`, `*.pem`, `*.key`, `*.crt`, `certs/`, `.vscode/`, and `.idea/` so secrets, TLS keys, and build artifacts are never committed.

```powershell
cp .env.example .env
```

Update `backend/.env` with your values:
- `DATABASE_URL`: Supabase Transaction Pooler URI (port `6543`, `?pgbouncer=true`)
- `DIRECT_URL`: Supabase Direct / Session URI (port `5432`, used by Prisma migrations)
- `TEST_DATABASE_URL`: Dedicated local/test PostgreSQL database URI (never point tests at production)
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: Strong, **distinct** secrets (minimum 32 characters each)
- `CORS_ORIGIN`: Comma-separated allowed frontend origins (e.g., `http://localhost:5173`) — same-origin Swagger UI requests are also permitted automatically
- `COOKIE_SECURE` & `COOKIE_SAME_SITE`: In production (`NODE_ENV=production`) or when `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true` is enforced at startup
- `PORT`: Server port (e.g., `3000` or `4000` if port `3000` is occupied locally)
- `SEED_SUPER_ADMIN_*`: Initial `SUPER_ADMIN` credentials used only by `prisma/seed.js`

*(If a database password contains special characters like `@`, URL-encode them, e.g. `%40`.)*

### 3. Generate Prisma Client, Migrate & Seed

```powershell
# Generate Prisma Client
npm run prisma:generate

# Apply migrations to Supabase / PostgreSQL
npm run prisma:deploy

# Ensure PostgreSQL CHECK constraints are applied
npm run prisma:constraints

# Seed initial SUPER_ADMIN account
npm run prisma:seed
```

For the dedicated test database (`TEST_DATABASE_URL`):
```powershell
npm run prisma:test:deploy
```

### 4. Run the Server

```powershell
# Development (nodemon + pino-pretty)
npm run dev

# Production
npm start
```

Open interactive API documentation:
- Swagger UI: `http://localhost:<PORT>/api-docs`
- OpenAPI JSON: `http://localhost:<PORT>/api-docs.json`
- Health check: `http://localhost:<PORT>/api/health`

---

## API Endpoints Overview

| Area | Method & Path | Auth / Role |
|---|---|---|
| Health | `GET /api/health` | Public |
| Docs | `GET /api-docs`, `GET /api-docs.json` | Public |
| Auth | `GET /api/auth/csrf-token` | Public |
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public (rate-limited) |
| Auth | `POST /api/auth/refresh`, `POST /api/auth/logout` | Cookie + CSRF |
| Auth | `GET /api/auth/me` | Authenticated |
| Users | `GET /api/users/me`, `PUT /api/users/me` | Authenticated |
| Admin Users | `GET /api/admin/users`, `GET /api/admin/users/:id` | `ADMIN`, `SUPER_ADMIN` |
| Admin Users | `POST /api/admin/users`, `PATCH /api/admin/users/:id/status`, `PATCH /api/admin/users/:id/role` | `SUPER_ADMIN` |
| Events | `GET /api/events`, `GET /api/events/search`, `GET /api/events/:id` | Public |
| Events | `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` | `ADMIN`, `SUPER_ADMIN` |
| Bookings | `POST /api/events/:id/book`, `GET /api/bookings/me`, `GET /api/bookings/:id` | Authenticated (owner / admin read) |
| Bookings | `POST /api/bookings/:id/cancel` | Authenticated (strict owner only) |
| Bookings | `GET /api/admin/bookings` | `ADMIN`, `SUPER_ADMIN` |
| Dashboard | `GET /api/admin/dashboard/stats`, `/revenue`, `/events` | `ADMIN`, `SUPER_ADMIN` |
| Audit Logs | `GET /api/admin/audit-logs` | `SUPER_ADMIN` |

---

## Key Security & Concurrency Guarantees

- **HTTP-Only Cookie Auth + Rotation:** JWT access and refresh tokens are stored exclusively in `HttpOnly` cookies (never returned in response JSON or stored in `localStorage`). Refresh tokens are SHA-256 hashed in PostgreSQL, rotated atomically on refresh, revoked on logout, and protected by **reuse detection** that revokes all active user sessions if a rotated token is replayed.
- **Database-Verified RBAC:** `authenticate` verifies the user's `role` and `isActive` status directly from PostgreSQL on every request; deactivated accounts are immediately blocked (`403`).
- **CSRF & Hardening:** Double-submit `X-CSRF-Token` validation on state-changing cookie requests, `helmet` security headers, strict origin `cors`, IP rate limiting, request payload limits (`10kb`), recursive prototype-pollution sanitization, Pino credential redaction, and safe error normalization.
- **Concurrent Booking & Cancellation Protection:** `bookTickets` and `cancelBooking` run inside PostgreSQL `READ COMMITTED` transactions with `SELECT ... FOR UPDATE` row-level locks, conditional atomic SQL seat updates (`available_seats >= tickets` / `available_seats + tickets <= total_seats`), bounded retries on transient serialization/deadlock errors, and exact `decimal.js` arithmetic.

---

## Testing & Verification

```powershell
cd backend

# Run full test suite
npm test

# Run with coverage report
npm run test:coverage
```

- **Latest verified run:** **17 test suites, 81/81 tests passing** against the dedicated PostgreSQL test database (`TEST_DATABASE_URL`), covering unit validation, RBAC, JWT/refresh reuse detection, CSRF, rate limiting, concurrent booking/cancellation race conditions, security hardening, and OpenAPI docs.

---

## My AI Usage

AI tools were used transparently throughout development in accordance with the Incubyte AI Usage Policy:

- **Antigravity AI:** Assisted with initial project scaffolding, Prisma 7 + Supabase PostgreSQL schema/migration setup, security auditing, environment/database troubleshooting, and generating/refining Jest + Supertest unit, integration, security, and concurrency test suites (including `Co-authored-by: Antigravity AI <antigravity-ai@noreply.local>` on AI-assisted commits).
- **GitHub Copilot:** Used for inline autocomplete suggestions on repetitive module boilerplate (controllers, routes, and validation definitions).
- **Manual Ownership & Verification:** All business rules, RBAC restrictions, PostgreSQL locking/transaction invariants, `.env` security boundaries, and test assertions were manually reviewed, adjusted where needed, and verified via live database runs and automated tests.
- **Prompt & Session Archive:** Detailed phase-by-phase notes are preserved in [backend/prompts/ai-session-history.md](./prompts/ai-session-history.md).
