# AI Prompts & Session History

This root `prompts/` folder preserves the AI tools and unedited session history used across the **phase-by-phase development** of the **Velora Events — Event Ticket Booking System**.

---

## Included Artifacts

| File / Tool | Role in Development | Status / Export Format |
|---|---|---|
| [`antigravity-session-history.jsonl`](./antigravity-session-history.jsonl) | **Antigravity AI** — TDD verification, API & database integration testing, bug fixing, security auditing, and UI/UX enhancement | Direct unmodified `.jsonl` export (`2,974` turns/events), redacted **only** for credentials/API keys, personal info, and local filesystem paths |
| **ChatGPT** | Deep clarification of functional requirements, concurrency/cancellation edge cases, RBAC permissions, and phase-by-phase architectural workflow | Used externally during early design clarification (share links / exports can be appended directly to this directory) |
| **Gemini** | Setting up Supabase PostgreSQL connection pooling (`DATABASE_URL` / `DIRECT_URL`), repository initialization, and modular backend/frontend directory structure | Used externally during environment and repository bootstrapping |
| **GitHub Copilot** | Inline editor auto-suggestions during backend development (controllers, services, middlewares, Zod schemas) | Inline IDE autocomplete completions (no separate standalone chat transcript generated) |

---

## Phase-by-Phase Engineering Workflow

Development progressed systematically phase by phase rather than in a single unverified code dump:

### Backend API & Database (`Phase 1` → `Phase 12`)
1. **Phase 1 — Project Initialization & Strict `.env` Validation:** Express 5 ESM scaffolding and Zod env parsing (`src/config/env.js`) with zero hardcoded secret fallbacks.
2. **Phase 2 — Supabase PostgreSQL & Prisma 7 ORM:** Configured `@prisma/adapter-pg` + `pg.Pool`, database migrations, idempotent `SUPER_ADMIN` seed, and 8 PostgreSQL `CHECK` constraints (`prisma/apply-constraints.js`).
3. **Phase 3 — Authentication, RBAC & CSRF:** HTTP-only JWT cookies (`accessToken`, `refreshToken`), SHA-256 refresh token rotation & reuse detection, double-submit `X-CSRF-Token`, role-gated `ADMIN` / `SUPER_ADMIN` keys, and rate limiting.
4. **Phase 4 — User Profile & Governance:** `/api/users/me` and `ADMIN` / `SUPER_ADMIN` governance (`/api/admin/users`) with session revocation and audit logs.
5. **Phase 5 — Events CRUD, Search & Cloudinary CDN:** Admin event management, seat additions, public search filters, and Multer + Cloudinary image pipeline (`incubyte` folder).
6. **Phase 6 — Concurrent Ticket Booking:** PostgreSQL `READ COMMITTED` transactions with `SELECT ... FOR UPDATE` row locks, conditional atomic seat decrement, and `decimal.js` arithmetic.
7. **Phase 7 — Strict Owner Booking Cancellation:** Atomic pre-event cancellation restoring seats cleanly and enforcing strict owner-only permissions.
8. **Phase 8 — Admin Analytics & Audit Logs:** Revenue aggregation, seat utilization metrics, and filterable audit logs.
9. **Phase 9 — Security Hardening:** Recursive prototype-pollution / null-byte sanitization, Helmet CSP, exact-origin CORS, and Pino credential redaction.
10. **Phase 10 — Full Unit, Integration & Concurrency Testing:** 17 Jest + Supertest suites (`84/84` passing).
11. **Phase 11 — Interactive Swagger / OpenAPI Docs:** OpenAPI 3.0.3 spec (`/api-docs`, `/api-docs.json`) with cookie & CSRF injection.
12. **Phase 12 — Production Readiness & Documentation:** `.env.example`, `.gitignore`, READMEs, and verified deployment checks.

### Frontend Platform & UI/UX Transformation (`Phase 1` → `Phase 10`)
1. **Architecture, Design System & Dual-Theme Engine:** CSS custom property Light/Dark/System tokens (`600ms` animated crossfade) and `EN` / `HI` / `GU` i18next localization.
2. **Secure Session & Data Layer:** Axios `withCredentials`, `X-CSRF-Token` injection, single-flight refresh lock, TanStack Query, and Zod + React Hook Form validation.
3. **Public Discovery, Booking & Dashboards:** Home, Explore, Event Details, User Dashboard, Admin Management, and SuperAdmin User/Audit workflows.
4. **Visual Experience & Multi-Library Polish:** React Bits `PrismaticAura` & pointer spotlight, Magic UI `BorderBeam` & `ShimmerButton`, Aceternity cosmic meteor backdrop, Watermelon glass pills, Hero UI category pills, Kibo live ticker, ReUI KPI cards, Flowbite timeline cards, Animate UI spring accordions, Glassy surfaces, Spline 3D ticket pass, and interactive India SVG Map + 3D Isometric Analytics.
