# Event Ticket Booking System — Backend API

Production-grade REST API backend for an Event Ticket Booking System built strictly in **JavaScript (ES Modules)** with **Node.js**, **Express 5**, **PostgreSQL (Supabase)**, **Prisma ORM 7**, **HTTP-only JWT cookies**, **Cloudinary**, **Zod**, **Pino**, **Swagger/OpenAPI**, and **Jest + Supertest** following **Test-Driven Development (TDD)**.

---

## Tech Stack

- **Runtime & Language:** Node.js (`v20+`), JavaScript (ES Modules, `"type": "module"`)
- **Framework:** Express `^5.3.0`
- **Database & ORM:** PostgreSQL (Supabase) + Prisma `7.10.1` (`@prisma/adapter-pg` + `pg`) & `@supabase/supabase-js`
- **Auth & Security:** `jsonwebtoken`, `bcrypt`, HTTP-only cookies, constant-time admin/super-admin registration key verification, `helmet` (with `res.cloudinary.com` `imgSrc`), `cors`, `express-rate-limit`, double-submit CSRF (`X-CSRF-Token`), prototype-pollution sanitization
- **Media Storage:** `cloudinary` (`^2.11.0`) + `multer` (`^2.5.0`) memory upload into configurable `CLOUDINARY_FOLDER` (`incubyte`)
- **Validation & Monetary Math:** `zod` (`.strict()` schemas), `decimal.js` (`Decimal(12, 2)`, zero floating-point arithmetic)
- **Logging & Docs:** `pino`, `pino-http` (secret/credential redaction), `swagger-ui-express` + `swagger-jsdoc` (OpenAPI 3.0.3)
- **Testing:** `jest` (`^30.4.2`), `supertest` (`^7.3.2`)

---

## Project Structure

```text
backend/
├── docs/
│   └── openapi.js                            # OpenAPI 3.0.3 spec & Swagger definitions
├── prisma/
│   ├── migrations/
│   │   ├── 20261210000001_init/migration.sql
│   │   ├── 20261211000001_add_event_images/migration.sql
│   │   └── migration_lock.toml
│   ├── apply-constraints.js                  # Applies PostgreSQL CHECK constraints
│   ├── migrate-event-images-cloudinary.js    # Uploads existing event covers to Cloudinary
│   ├── schema.prisma                         # User, Event, Booking, RefreshToken, AuditLog
│   ├── seed.js                               # Idempotent initial SUPER_ADMIN seed
│   └── seed-demo-india.js                    # India-wide realistic demo dataset seeder
├── prompts/
│   └── ai-session-history.md                 # Preserved AI conversation notes
├── src/
│   ├── config/
│   │   ├── cloudinary.js                     # Cloudinary SDK upload & asset deletion helpers
│   │   ├── database.js                       # Singleton PrismaClient + pg Pool adapter
│   │   ├── env.js                            # Strict Zod env parser & startup guards
│   │   └── logger.js                         # Pino logger with credential redaction paths
│   ├── middlewares/
│   │   ├── authenticate.js                   # Verifies accessToken cookie & DB isActive
│   │   ├── authorize.js                      # Role-Based Access Control guard
│   │   ├── csrf.js                           # Double-submit X-CSRF-Token verification
│   │   ├── errorHandler.js                   # Standardized JSON error normalization
│   │   ├── notFound.js                       # 404 handler
│   │   ├── rateLimiter.js                    # Auth & global API rate limiters
│   │   ├── sanitize.js                       # Recursive prototype-pollution & null-byte cleaner
│   │   ├── upload.js                         # Optional Multer memory image upload (5 MB, JPEG/PNG/WebP/AVIF)
│   │   └── validate.js                       # Strict Zod schema middleware
│   ├── modules/
│   │   ├── admin/                            # Stats, revenue, event utilization, audit logs
│   │   ├── auth/                             # Register (key-gated ADMIN/SUPER_ADMIN), login, refresh, logout, me
│   │   ├── bookings/                         # Atomic FOR UPDATE booking, cancellation, admin list
│   │   ├── events/                           # Public listing/search, admin CRUD, Cloudinary media, add-seats
│   │   └── users/                            # Profile management & SUPER_ADMIN user governance
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── asyncHandler.js
│   │   ├── cookie.js
│   │   └── jwt.js
│   ├── app.js                                # Express app setup & route mounts
│   └── server.js                             # HTTP server bootstrap & graceful shutdown
├── tests/                                    # Unit, integration, security & concurrency suites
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

All backend configuration is read strictly from `backend/.env` (`src/config/env.js`) with startup validation.
Both root `.gitignore` and `backend/.gitignore` ignore `.env`, `.env.*` (except `.env.example`), `node_modules/`, `coverage/`, `logs/`, `*.log`, `*.pem`, `*.key`, `*.crt`, `certs/`, `uploads/`, `tmp/`, `.vscode/`, and `.idea/`.

```powershell
cp .env.example .env
```

Configure `backend/.env`:
- **`DATABASE_URL`**: Supabase Transaction Pooler URI (port `6543`, `?pgbouncer=true`)
- **`DIRECT_URL`**: Supabase Direct / Session URI (port `5432`, used for Prisma migrations)
- **`TEST_DATABASE_URL`**: Dedicated PostgreSQL test database URI (never point Jest tests at production)
- **`JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`**: Strong, distinct secrets (minimum 32 characters)
- **`CORS_ORIGIN`**: Comma-separated allowed origins (e.g., `http://localhost:5173`)
- **`SEED_SUPER_ADMIN_*`**: Initial `SUPER_ADMIN` credentials for `prisma/seed.js`
- **`ADMIN_REGISTRATION_KEY` & `SUPER_ADMIN_REGISTRATION_KEY`**: Distinct secret keys (`>= 16` characters) required when signing up directly as `ADMIN` or `SUPER_ADMIN`
- **`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`**: Cloudinary credentials (`CLOUDINARY_FOLDER=incubyte`)

*(If database passwords contain special characters like `@`, URL-encode them, e.g. `%40`.)*

### 3. Generate Prisma Client, Migrate & Seed

```powershell
# Generate Prisma Client
npm run prisma:generate

# Apply all migrations (including image_url / image_public_id columns)
npm run prisma:deploy

# Apply PostgreSQL CHECK constraints
npm run prisma:constraints

# Seed initial SUPER_ADMIN account
npm run prisma:seed

# Optional: populate realistic India-wide demo events, users & bookings
node prisma/seed-demo-india.js

# Optional: upload curated cover images for existing events into Cloudinary (incubyte)
node prisma/migrate-event-images-cloudinary.js
```

For the dedicated test database (`TEST_DATABASE_URL`):

```powershell
npm run prisma:test:deploy
npm run prisma:test:constraints
```

### 4. Run the Server

```powershell
# Development (nodemon + pino-pretty)
npm run dev

# Production
npm start
```

Open interactive endpoints:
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
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public *(rate-limited; elevated signup requires key)* |
| Auth | `POST /api/auth/refresh`, `POST /api/auth/logout` | Cookie + CSRF |
| Auth | `GET /api/auth/me` | Authenticated |
| Users | `GET /api/users/me`, `PUT /api/users/me` | Authenticated |
| Admin Users | `GET /api/admin/users`, `GET /api/admin/users/:id` | `ADMIN`, `SUPER_ADMIN` |
| Admin Users | `POST /api/admin/users`, `PATCH /api/admin/users/:id/status`, `PATCH /api/admin/users/:id/role` | `SUPER_ADMIN` |
| Events | `GET /api/events`, `GET /api/events/search`, `GET /api/events/:id` | Public |
| Events | `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` | `ADMIN`, `SUPER_ADMIN` *(supports multipart image)* |
| Bookings | `POST /api/events/:id/book`, `GET /api/bookings/me`, `GET /api/bookings/:id` | Authenticated (owner / admin read) |
| Bookings | `POST /api/bookings/:id/cancel` | Authenticated *(strict owner only)* |
| Bookings | `GET /api/admin/bookings` | `ADMIN`, `SUPER_ADMIN` |
| Dashboard | `GET /api/admin/dashboard/stats`, `/revenue`, `/events` | `ADMIN`, `SUPER_ADMIN` |
| Audit Logs | `GET /api/admin/audit-logs` | `SUPER_ADMIN` |

---

## Key Security & Concurrency Guarantees

- **HTTP-Only Cookie Auth + Rotation:** Access & refresh JWTs live strictly in `HttpOnly` cookies. Refresh tokens are SHA-256 hashed in PostgreSQL, rotated atomically, revoked on logout, and guarded by reuse detection that revokes all user sessions on replay.
- **Role-Gated Signup & Database-Verified RBAC:** Elevated public registration requires matching server secrets checked via `crypto.timingSafeEqual`; `authenticate` verifies live DB `role` and `isActive` on every call.
- **CSRF, Upload Safety & Hardening:** Double-submit `X-CSRF-Token`, `helmet` CSP allowing Cloudinary CDN images, strict origin `cors`, rate limiting, `10kb` JSON limits, Multer 5 MB image MIME filtering (`JPEG`, `PNG`, `WebP`, `AVIF`), recursive input sanitization, and Pino credential redaction (`JWT_*`, `ADMIN_REGISTRATION_KEY`, `CLOUDINARY_API_*`).
- **Concurrent Booking & Cancellation Protection:** `bookTickets` and `cancelBooking` run inside `READ COMMITTED` PostgreSQL transactions with `SELECT ... FOR UPDATE` locks, atomic SQL seat updates, bounded transient retries, and `decimal.js` arithmetic.

---

## Testing & Verification

```powershell
cd backend

# Run full suite sequentially
npm test -- --runInBand

# Run with coverage
npm run test:coverage
```

- **Latest verified run:** **17 test suites, 83/83 tests passing** against `TEST_DATABASE_URL`, covering authentication, role-key verification, refresh reuse detection, RBAC, CSRF, rate limiting, Cloudinary image persistence & MIME validation, concurrent booking/cancellation race conditions, security hardening, and Swagger/OpenAPI docs.

---

## My AI Usage

AI tools were used transparently throughout development in accordance with the Incubyte AI Usage Policy:

- **Antigravity AI:** Assisted with initial project scaffolding, Prisma 7 + Supabase schema/migration setup, security auditing, India demo dataset seeding, and Jest + Supertest unit, integration, security, and concurrency suites (`Co-authored-by: Antigravity AI <antigravity-ai@noreply.local>` on AI-assisted commits).
- **GitHub Copilot:** Used for inline autocomplete suggestions on repetitive module boilerplate and validation definitions.
- **Manual Ownership & Verification:** Business rules, RBAC guards, PostgreSQL transaction locks, `.env` security boundaries, Cloudinary setup, and test assertions were manually reviewed and verified against live databases.
- **Prompt & Session Archive:** Phase-by-phase notes are preserved in [backend/prompts/ai-session-history.md](./prompts/ai-session-history.md).
