# AI Conversation & Development Log

This file preserves a transparent summary of prompts, architectural decisions, debugging steps, and TDD progression across all 12 development phases of the **Event Ticket Booking System Backend**.

---

## Development Methodology

- **Workflow:** Built incrementally across 12 phases (initialization → Prisma/PostgreSQL → auth/RBAC → users → events → concurrent booking → cancellation → admin analytics → security hardening → TDD coverage → Swagger/OpenAPI → README & GitHub preparation).
- **TDD Cycle:** Every feature followed Red-Green-Refactor (`tests/` written and verified failing before implementation, then implemented and refactored).
- **AI Tooling Transparency:**
  - **Antigravity AI:** Used for project scaffolding, Prisma 7 PostgreSQL schema/migration design, security hardening audit, debugging environment/port/database issues, and generating/refining Jest + Supertest unit and integration test suites.
  - **GitHub Copilot:** Used for inline autocomplete suggestions on repetitive controller, validation, and service boilerplate.
  - **Manual Verification:** Every generated schema, transaction query, authorization boundary, and test suite was reviewed and verified against live PostgreSQL/Supabase databases and automated Supertest runs.

---

## Phase-by-Phase Prompt & Implementation Summary

1. **Phase 1 — Project Initialization & Strict `.env` Configuration**
   - Prompted for a JavaScript-only (ESM) Express backend modular structure.
   - Follow-up adjustment: Enforced loading **all** environment variables strictly from `backend/.env` via `dotenv` (`override: true`) and Zod validation (`src/config/env.js`), removing hardcoded fallback defaults in code.
2. **Phase 2 — PostgreSQL & Prisma ORM (Supabase)**
   - Configured Prisma 7 (`prisma.config.js`, `prisma/schema.prisma`) with `@prisma/adapter-pg` and `pg.Pool` connecting to Supabase PostgreSQL (`DATABASE_URL` pooler + `DIRECT_URL` direct).
   - Resolved `P3005` baseline and `28P01` credential shadowing issues, added `prisma/apply-constraints.js` for 8 PostgreSQL `CHECK` constraints, and built idempotent `prisma/seed.js` for initial `SUPER_ADMIN`.
3. **Phase 3 — Authentication, Authorization & Security Middlewares**
   - Implemented HTTP-only cookie JWT auth (`accessToken`, `refreshToken`), SHA-256 refresh token storage, rotation with reuse detection (revoking all sessions on reuse), logout revocation, double-submit CSRF protection (`X-CSRF-Token`), rate limiting, and DB-backed `authenticate` / `authorize` middlewares.
4. **Phase 4 — User & Role Management**
   - Added `/api/users/me` profile endpoints and `/api/admin/users` management (`ADMIN` read access; `SUPER_ADMIN`-only account creation, status activation/deactivation with refresh token revocation, and role updates with self-lockout prevention).
   - Configured `maxWorkers: 1` in `jest.config.js` so integration suites sharing `TEST_DATABASE_URL` do not race during cleanup.
5. **Phase 5 — Event CRUD & Search APIs**
   - Added admin event creation/update/delete/seat addition and public browsing/search (`q`, `name`, `venue`, `category`, date range, price range, pagination, sorting) with `Decimal(12, 2)` pricing.
6. **Phase 6 — Ticket Booking & Concurrent Booking Protection**
   - Implemented `POST /api/events/:id/book` inside PostgreSQL `READ COMMITTED` transactions with `SELECT ... FOR UPDATE` row-level locks, conditional SQL seat updates (`available_seats >= tickets`), bounded retries on transient conflicts, and `decimal.js` total price calculation.
   - Verified with concurrent multi-user Supertest race-condition suites (zero overbooking).
7. **Phase 7 — Booking Cancellation**
   - Implemented `POST /api/bookings/:id/cancel` enforcing strict owner-only access (blocking even `ADMIN`/`SUPER_ADMIN` from cancelling another user's booking), pre-event cutoff checks, double-cancellation prevention (`409`), atomic seat restoration, and concurrency testing.
8. **Phase 8 — Admin Dashboard & Audit Logs**
   - Implemented `/api/admin/dashboard/stats`, `/revenue`, `/events` (`ADMIN` / `SUPER_ADMIN`) with `Decimal` revenue totals excluding cancelled bookings, and `/api/admin/audit-logs` (`SUPER_ADMIN` only).
9. **Phase 9 — Security Hardening & Error Handling**
   - Added recursive prototype-pollution & null-byte sanitization (`src/middlewares/sanitize.js`), Prisma/Zod/CORS/payload error normalization without DB or stack leaks, and Pino credential/token redaction tests.
10. **Phase 10 — Complete API Testing & Coverage**
    - Expanded edge-case tests across all modules, reaching **93.25% statement coverage** and **98.06% function coverage** across 16 suites (78 tests at Phase 10, 80 tests after Phase 11).
11. **Phase 11 — Swagger / OpenAPI Documentation**
    - Authored OpenAPI 3.0.3 spec (`docs/openapi.js`) covering all 25 endpoints, cookie/CSRF security schemes, and RBAC rules; mounted Swagger UI at `/api-docs` with route-scoped CSP.
    - Diagnosed local `localhost:3000` conflict with Grafana and moved local backend dev port to `4000` in `.env`.
12. **Phase 12 — Final Documentation & GitHub Preparation**
    - Finalized `README.md` (with setup, API reference, testing, and `My AI Usage`) and `prompts/ai-session-history.md`.
