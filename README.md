<div align="center">

# 🎟️ Velora Events — Event Ticket Booking System

### Full-Stack Secure Ticketing, Concurrent Seat Reservation & Geographic Revenue Analytics Platform

**Production-grade JavaScript monorepo featuring atomic PostgreSQL seat locking, HTTP-only JWT cookie authentication with refresh rotation, Cloudinary CDN media management, multilingual i18n (`EN` / `HI` / `GU`), and interactive India revenue analytics.**

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)](https://expressjs.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)](https://supabase.com)
[![Prisma](https://img.shields.io/badge/Prisma-7.10-2D3748?logo=prisma&logoColor=white)](https://prisma.io)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-CDN-3448C5?logo=cloudinary&logoColor=white)](https://cloudinary.com)
[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](#license)

[Backend Docs](./backend/README.md) · [Frontend Docs](./frontend/README.md) · [Demo Credentials](./docs/DEMO_CREDENTIALS.md) · [OpenAPI Spec](./backend/docs/openapi.js) · [AI Chat History](./prompts/)

</div>

---

## 📋 Table of Contents

1. [Overview](#-overview)
2. [System Architecture](#-system-architecture)
3. [Data Flow](#-data-flow)
4. [Entity-Relationship (ER) Diagram](#-entity-relationship-er-diagram)
5. [Class & Module Diagram](#-class--module-diagram)
6. [RBAC Roles & Access Matrix](#-rbac-roles--access-matrix)
7. [Tech Stack](#-tech-stack)
8. [Project Folder Structure](#-project-folder-structure)
9. [Repository Clone & Quick Start](#-repository-clone--quick-start)
10. [Environment Setup](#-environment-setup)
11. [Complete REST API Reference](#-complete-rest-api-reference)
12. [Application Screenshots](#-application-screenshots)
13. [Phase-by-Phase Development Structure](#-phase-by-phase-development-structure)
14. [Test Report & Verification](#-test-report--verification)
15. [My AI Usage](#my-ai-usage)

---

## 🎯 Overview

Velora Events is an enterprise-ready full-stack Event Ticket Booking System built strictly in **JavaScript (ES Modules)** with zero TypeScript across both services:

### 🎨 Frontend (`frontend/` — React 18 + Vite + Tailwind CSS)
Responsive, accessible SPA supporting **Light / Dark / System** themes, **English / Hindi / Gujarati** live translation with INR formatting, role-gated onboarding, Cloudinary cover uploads, an interactive **India City Revenue Map**, **3D Isometric Pillars**, and Recharts multi-axis analytics.

### 🔧 Backend (`backend/` — Node.js + Express 5 + Prisma 7)
Modular MVC + Service Layer REST API backed by **Supabase PostgreSQL**, enforcing HTTP-only JWT cookies, SHA-256 refresh token rotation & reuse detection, double-submit CSRF protection, Zod `.strict()` validation, `decimal.js` money math, `SELECT ... FOR UPDATE` concurrent booking protection, Pino redaction logging, and Swagger/OpenAPI docs.

### Key Capabilities

| Feature | Description |
|---------|-------------|
| 🔐 **HTTP-Only Cookie Auth** | Access & Refresh JWTs stored exclusively in `HttpOnly` cookies (never `localStorage`) with automatic single-flight rotation & reuse detection |
| 🛡️ **RBAC + Key-Gated Admin Signup** | Enforces `USER`, `ADMIN`, and `SUPER_ADMIN` permissions in PostgreSQL; elevated signups require constant-time verified authorization keys |
| ⚡ **Zero-Overbooking Transactions** | PostgreSQL `READ COMMITTED` transactions with `SELECT ... FOR UPDATE` row locks, conditional atomic seat updates, and transient conflict retries |
| 💰 **Exact Monetary Precision** | PostgreSQL `DECIMAL(12, 2)` paired with `decimal.js` on backend and frontend (zero floating-point arithmetic) |
| ☁️ **Cloudinary Image Pipeline** | Multer memory upload + Cloudinary CDN storage (`incubyte` folder) with automated cleanup on event replace/delete |
| 🗺️ **India Geo & 3D Analytics** | Clickable India city revenue map, 3D isometric revenue pillars, Radar, Composed Dual-Axis, Bubble Scatter, Radial Gauge & Treemap charts |
| 🌐 **Multilingual & Theme-Aware** | Complete `en`, `hi`, and `gu` translation namespaces with localized dates/INR currency and Light/Dark/System themes |
| 📖 **Interactive OpenAPI Docs** | Built-in Swagger UI with automatic CSRF header injection and cookie credential forwarding |

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                             PRESENTATION LAYER                               │
│  React 18 SPA · Vite 6 · Tailwind CSS · Radix UI · Framer Motion · Recharts │
│  Axios (withCredentials + CSRF + Single-Flight Refresh) · TanStack Query     │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     │ HTTPS / REST + HTTP-Only Cookies + X-CSRF-Token
┌────────────────────────────────────┴─────────────────────────────────────────┐
│                             APPLICATION LAYER                                │
│  Express 5 · Helmet CSP · Exact-Origin CORS · Rate Limiters · Zod Strict     │
│  JWT Cookie Auth · Double-Submit CSRF · Multer · Pino Redacted Logging       │
│  Modules: Auth │ Users │ Events │ Bookings │ Admin Analytics │ OpenAPI Docs  │
└───────────────┬─────────────────────────────────────────┬────────────────────┘
                │ Prisma 7 (@prisma/adapter-pg + pg)      │ Cloudinary SDK v2
                ▼                                         ▼
┌────────────────────────────────────┐      ┌──────────────────────────────────┐
│            DATA LAYER              │      │        EXTERNAL MEDIA CDN        │
│   Supabase PostgreSQL Database     │      │   Cloudinary Storage             │
│   Tables: users, events, bookings, │      │   Folder: incubyte/              │
│   refresh_tokens, audit_logs       │      │   Auto WebP/AVIF & 1400px limit  │
└────────────────────────────────────┘      └──────────────────────────────────┘
```

---

## 🔄 Data Flow

### 1. Authentication, Booking Transaction & Admin Analytics Flow

```mermaid
sequenceDiagram
    actor Client as Browser / React SPA
    participant API as Express 5 Backend
    participant DB as Supabase PostgreSQL
    participant CDN as Cloudinary (incubyte)

    Note over Client,API: Authentication & Session Security
    Client->>API: GET /api/auth/csrf-token
    API-->>Client: Set-Cookie csrfToken + JSON token
    Client->>API: POST /api/auth/login (email, password)
    API->>DB: Verify User (isActive, bcrypt.compare)
    API->>DB: Store SHA-256 hashed RefreshToken
    API-->>Client: Set-Cookie HttpOnly accessToken & refreshToken

    Note over Client,CDN: Event Creation with Cover Image
    Client->>API: POST /api/events (multipart/form-data + X-CSRF-Token)
    API->>API: authenticate -> authorize(ADMIN, SUPER_ADMIN) -> Multer -> Zod
    API->>CDN: Upload optimized image buffer to folder "incubyte"
    CDN-->>API: secure_url + public_id
    API->>DB: Insert Event (imageUrl, imagePublicId, Decimal price)
    API-->>Client: 201 Created

    Note over Client,DB: Concurrent Seat Booking Protection
    Client->>API: POST /api/events/:id/book (tickets, X-CSRF-Token)
    API->>DB: BEGIN TRANSACTION (READ COMMITTED)
    API->>DB: SELECT ... FROM events WHERE id = :id FOR UPDATE
    API->>DB: UPDATE events SET available_seats = available_seats - :n WHERE available_seats >= :n
    API->>DB: INSERT INTO bookings (status CONFIRMED, unitPrice, totalPrice)
    API->>DB: INSERT INTO audit_logs (BOOKING_CREATED)
    API->>DB: COMMIT
    API-->>Client: 201 Confirmed Booking

    Note over Client,DB: Admin City Revenue & Charts
    Client->>API: GET /api/admin/dashboard/revenue?limit=100
    API->>DB: Aggregate confirmed bookings per event
    API-->>Client: Event revenue & venue payload
    Client->>Client: Project venues onto India SVG Map & 3D/Recharts views
```

---

## 🗄️ Entity-Relationship (ER) Diagram

Matches [schema.prisma](./backend/prisma/schema.prisma) and PostgreSQL CHECK constraints applied by migrations and [apply-constraints.js](./backend/prisma/apply-constraints.js):

```mermaid
erDiagram
    USER {
        uuid id PK
        varchar name
        varchar email UK
        string password_hash
        enum role "USER | ADMIN | SUPER_ADMIN"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    EVENT {
        uuid id PK
        varchar event_code UK
        varchar name
        text description
        varchar venue
        varchar category
        timestamptz date
        decimal ticket_price "Decimal(12,2)"
        int total_seats
        int available_seats
        text image_url "Nullable"
        varchar image_public_id "Nullable"
        uuid created_by_id FK "Nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    BOOKING {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        int tickets
        decimal unit_price "Decimal(12,2)"
        decimal total_price "Decimal(12,2)"
        enum status "CONFIRMED | CANCELLED"
        timestamptz booked_at
        timestamptz cancelled_at "Nullable"
        timestamptz created_at
        timestamptz updated_at
    }

    REFRESH_TOKEN {
        uuid id PK
        uuid user_id FK
        string token_hash UK
        timestamptz expires_at
        timestamptz revoked_at "Nullable"
        uuid replaced_by_token_id FK "Nullable"
        timestamptz created_at
    }

    AUDIT_LOG {
        uuid id PK
        uuid actor_id FK "Nullable"
        varchar action
        varchar entity_type
        varchar entity_id
        json metadata "Nullable"
        timestamptz created_at
    }

    USER ||--o{ EVENT : "creates (SetNull)"
    USER ||--o{ BOOKING : "books (Restrict)"
    EVENT ||--o{ BOOKING : "receives (Restrict)"
    USER ||--o{ REFRESH_TOKEN : "owns (Cascade)"
    REFRESH_TOKEN |o--o{ REFRESH_TOKEN : "rotates to (SetNull)"
    USER |o--o{ AUDIT_LOG : "triggers (SetNull)"
```

---

## 🧩 Class & Module Diagram

```mermaid
classDiagram
    class ExpressApp {
        +helmet()
        +cors(allowedOrigins)
        +apiRateLimiter()
        +csrfProtection()
        +errorHandler()
    }

    class AuthModule {
        +register(name, email, password, role, registrationKey)
        +login(email, password)
        +refresh(refreshTokenCookie)
        +logout(refreshTokenCookie)
        +me(user)
    }

    class UsersModule {
        +getMe(userId)
        +updateMe(userId, name, email)
        +listUsers(filters)
        +getUserById(id)
        +createUser(payload)
        +updateUserStatus(id, isActive)
        +updateUserRole(id, role)
    }

    class EventsModule {
        +listEvents(pagination)
        +searchEvents(q, venue, category, price, date)
        +getEventById(id)
        +createEvent(data, imageFile)
        +updateEvent(id, data, imageFile)
        +deleteEvent(id)
        +addSeats(id, seats)
    }

    class BookingsModule {
        +bookTickets(userId, eventId, tickets)
        +getMyBookings(userId, filters)
        +getBookingById(requestor, bookingId)
        +cancelBooking(userId, bookingId)
        +getAllBookings(filters)
    }

    class AdminAnalyticsModule {
        +getDashboardStats()
        +getEventWiseRevenue(dateRange, pagination)
        +getDashboardEvents(filters)
        +getAuditLogs(filters)
    }

    class CloudinaryStorage {
        +uploadImageBuffer(buffer, folder)
        +uploadImageFromUrl(url, folder)
        +deleteCloudinaryAsset(publicId)
    }

    class ReactClient {
        +AuthContext
        +ThemeContext
        +axiosInstance
        +analyticsService
        +IndiaRevenueMap
        +Isometric3DRevenueChart
    }

    ExpressApp --> AuthModule
    ExpressApp --> UsersModule
    ExpressApp --> EventsModule
    ExpressApp --> BookingsModule
    ExpressApp --> AdminAnalyticsModule
    EventsModule --> CloudinaryStorage
    ReactClient --> ExpressApp : "withCredentials + X-CSRF-Token"
```

---

## 🔐 RBAC Roles & Access Matrix

Role enforcement is verified directly against PostgreSQL inside `authenticate` (blocking deactivated accounts with `403`) and `authorize(...roles)` middleware.

### Account Roles & Registration Rules

- **Public signup (`USER`):** Default role on `POST /api/auth/register`. Attempting to submit `ADMIN` or `SUPER_ADMIN` without a matching server-configured secret key is rejected (`422` missing key / `403` invalid key).
- **Key-gated elevated signup (`ADMIN` / `SUPER_ADMIN`):** Verified in constant time using `crypto.timingSafeEqual` against `ADMIN_REGISTRATION_KEY` / `SUPER_ADMIN_REGISTRATION_KEY` in `backend/.env`.
- **Safe initial `SUPER_ADMIN`:** Created idempotently via `npm run prisma:seed` using `SEED_SUPER_ADMIN_*` environment variables.

### Permission Matrix

| Capability | Guest | USER | ADMIN | SUPER_ADMIN |
|---|:---:|:---:|:---:|:---:|
| Browse, search, & view public events | ✅ | ✅ | ✅ | ✅ |
| Register / Login / Refresh / Logout | ✅ | ✅ | ✅ | ✅ |
| Book tickets (`POST /api/events/:id/book`) | ❌ | ✅ | ✅ | ✅ |
| View & cancel **own** confirmed future bookings | ❌ | ✅ | ✅ | ✅ |
| Cancel **another user's** booking (`POST /api/bookings/:id/cancel`) | ❌ | ❌ | ❌ *(blocked)* | ❌ *(blocked)* |
| View & update own profile (`GET/PUT /api/users/me`) | ❌ | ✅ | ✅ | ✅ |
| Create / Update / Delete / Add seats to events | ❌ | ❌ | ✅ | ✅ |
| View all bookings (`GET /api/admin/bookings`) | ❌ | ❌ | ✅ | ✅ |
| View dashboard stats, revenue, & India map analytics | ❌ | ❌ | ✅ | ✅ |
| View registered users (`GET /api/admin/users`, `/:id`) | ❌ | ❌ | ✅ | ✅ |
| Create managed accounts (`POST /api/admin/users`) | ❌ | ❌ | ❌ | ✅ |
| Change user roles & activate/deactivate accounts | ❌ | ❌ | ❌ | ✅ |
| Inspect administrative Audit Logs (`GET /api/admin/audit-logs`) | ❌ | ❌ | ❌ | ✅ |

---

## 🛠️ Tech Stack

### Backend (`backend/package.json`)

| Technology | Version | Purpose |
|---|---|---|
| Node.js | `20+` (`"type": "module"`) | ES Module JavaScript runtime |
| Express | `^5.3.0` | Modular REST API server |
| PostgreSQL / `@supabase/supabase-js` | `^2.120.0` | Primary Supabase PostgreSQL datastore |
| Prisma & `@prisma/adapter-pg` | `7.10.1` + `pg ^8.23.1` | Type-safe schema migrations & transactional queries |
| `jsonwebtoken` & `bcrypt` | `^9.0.3` / `^6.0.0` | Short-lived HTTP-only JWTs & password hashing |
| `zod` | `^4.6.7` | Strict request body/query/param validation |
| `decimal.js` | `^10.6.0` | Exact fixed-precision ticket/revenue math |
| `cloudinary` & `multer` | `^2.11.0` / `^2.5.0` | Multipart upload & CDN media storage |
| `helmet`, `cors`, `express-rate-limit` | `^9.0.0` / `^2.8.6` / `^8.7.6` | Security headers, origin locks & throttling |
| `pino` & `pino-http` | `^10.4.0` / `^11.0.0` | Structured JSON logging with secret redaction |
| `swagger-ui-express` & `swagger-jsdoc` | `^5.0.1` / `^6.3.0` | OpenAPI 3.0.3 docs & Swagger UI |
| `jest` & `supertest` | `^30.4.2` / `^7.3.2` | TDD unit, integration, security & concurrency tests |

### Frontend (`frontend/package.json`)

| Technology | Version | Purpose |
|---|---|---|
| React & React Router DOM | `^18.3.1` / `^7.2.0` | Component UI & lazy-loaded role routes |
| Vite & `vite-plugin-compression` | `^6.2.0` / `^0.5.1` | Fast HMR, vendor chunking, Gzip & Brotli assets |
| Tailwind CSS & DaisyUI | `^3.4.17` / `^4.12.23` | Theme-aware styling (`Light`, `Dark`, `System`) |
| Radix UI Primitives | Dialog, Dropdown, Select, Popover, Switch, Tabs, Tooltip | Accessible UI controls (`src/components/ui/`) |
| TanStack Query & Axios | `^5.66.0` / `^1.8.1` | Caching, deduplication, CSRF & single-flight refresh |
| React Hook Form & Zod | `^7.54.2` / `^3.24.2` | Schema-validated authentication & event forms |
| Recharts & Custom SVG Geo/3D | `^2.15.1` | India revenue map, 3D pillars, Radar, Composed, Scatter, Radial & Treemap charts |
| Framer Motion & `cmdk` & `sonner` | `^12.4.7` / `^1.0.4` / `^2.0.1` | Smooth motion, `Ctrl+K` command menu & toast alerts |
| `i18next` & `react-i18next` | `^24.2.2` / `^15.4.1` | Full `EN`, `HI`, `GU` runtime localization & INR formats |
| Vitest & React Testing Library | `^3.0.7` / `^16.2.0` | Automated frontend behavioral tests |

---

## 📁 Project Folder Structure

```text
event-booking-system/
├── prompts/
│   ├── antigravity-session-history.jsonl         # Raw redacted Antigravity AI session log
│   └── README.md                                 # AI workflow & phase-by-phase index
│
├── docs/
│   └── screenshots/                              # Live application screenshots
│
├── backend/
│   ├── docs/
│   │   └── openapi.js                            # OpenAPI 3.0.3 spec & cookie auth docs
│   ├── prisma/
│   │   ├── migrations/                           # PostgreSQL DDL & image column migrations
│   │   ├── apply-constraints.js                  # PostgreSQL CHECK constraint verifier
│   │   ├── migrate-event-images-cloudinary.js    # Backfills event covers to Cloudinary
│   │   ├── schema.prisma                         # Prisma models & indexes
│   │   ├── seed.js                               # Idempotent SUPER_ADMIN seed
│   │   └── seed-demo-india.js                    # India-wide multi-city dataset seeder
│   ├── src/
│   │   ├── config/                               # env.js, database.js, logger.js, cloudinary.js
│   │   ├── middlewares/                          # authenticate, authorize, csrf, upload, validate, rateLimiter, sanitize, errorHandler, notFound
│   │   ├── modules/                              # admin/, auth/, bookings/, events/, users/ (routes, controllers, services, validations)
│   │   ├── utils/                                # ApiError, ApiResponse, asyncHandler, cookie, jwt
│   │   ├── app.js                                # Express app & middleware pipeline
│   │   └── server.js                             # HTTP listener & graceful shutdown
│   ├── tests/                                    # admin/, auth/, bookings/, docs/, events/, security/, users/ + core/db/health tests
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── public/assets/                            # Offline fallback event artwork
│   ├── src/
│   │   ├── api/                                  # axiosInstance, authApi, eventApi, bookingApi, adminApi, userApi
│   │   ├── components/                           # admin/, animations/, bookings/, charts/ (IndiaRevenueMap, Isometric3DChart, AnalyticsCharts, AdvancedAnalyticsCharts), common/, dashboard/, events/, forms/, layout/, navigation/, ui/
│   │   ├── context/                              # AuthContext, ThemeContext
│   │   ├── hooks/                                # useAuth, useTheme, useLanguage, useDebounce, useEvents, useBookings
│   │   ├── layouts/                              # PublicLayout, DashboardLayout, AdminLayout
│   │   ├── locales/                              # en/, hi/, gu/ namespaces (common, auth, events, bookings, dashboard, admin)
│   │   ├── pages/                                # public/, auth/, user/, admin/, superadmin/
│   │   ├── routes/                               # AppRoutes (React.lazy + Suspense), ProtectedRoute, RoleBasedRoute
│   │   ├── services/                             # analyticsService (Decimal aggregation)
│   │   ├── store/                                # uiStore (Zustand)
│   │   ├── styles/                               # themes.css, globals.css, animations.css
│   │   └── utils/                                # cn, constants, formatters, indiaGeoData, validators
│   ├── tests/                                    # Vitest + RTL test suites
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
│
├── .gitignore                                    # Shared root Git ignore rules
└── README.md                                     # ← This file
```

---

## 🚀 Repository Clone & Quick Start

### Prerequisites

| Tool | Minimum Version | Link |
|---|---|---|
| Node.js | `20+` LTS | [nodejs.org](https://nodejs.org) |
| PostgreSQL / Supabase | PostgreSQL `15+` | [supabase.com](https://supabase.com) |
| Cloudinary Account | Free or Paid tier | [cloudinary.com](https://cloudinary.com) |
| Git | `2.x` | [git-scm.com](https://git-scm.com) |

### 1. Clone the Repository

```bash
git clone https://github.com/Fenil412/event-booking-system.git
cd event-booking-system
```

### 2. Backend Setup & Run

```bash
cd backend
npm install
cp .env.example .env
# Edit backend/.env with your Supabase PostgreSQL, JWT, Role Key, and Cloudinary values

npm run prisma:generate
npm run prisma:deploy
npm run prisma:constraints
npm run prisma:seed

# Optional: populate rich India-wide sample users, events & bookings
node prisma/seed-demo-india.js

# Optional: sync existing event cover images into your Cloudinary incubyte folder
node prisma/migrate-event-images-cloudinary.js

# Start development API server
npm run dev
```

Backend URLs (when `PORT=4000` in `backend/.env`):
- **Health Check:** `http://localhost:4000/api/health`
- **Swagger UI:** `http://localhost:4000/api-docs`
- **OpenAPI JSON:** `http://localhost:4000/api-docs.json`

### 3. Frontend Setup & Run

```bash
cd ../frontend
npm install
cp .env.example .env
# Verify VITE_API_BASE_URL matches your running backend port (e.g. http://localhost:4000)

npm run dev
```

Frontend App URL: `http://localhost:5173`

---

## ⚙️ Environment Setup

Both `.gitignore` files exclude `.env`, `.env.*` (keeping `.env.example`), TLS certs/keys (`*.pem`, `*.key`, `*.crt`, `certs/`), `node_modules/`, `dist/`, `coverage/`, and logs.

### Backend (`backend/.env.example`)

```env
# Server Configuration
NODE_ENV=development
PORT=3000
SERVICE_NAME=event-booking-api
TRUST_PROXY=1
LOG_LEVEL=info
REQUEST_BODY_LIMIT=10kb
SHUTDOWN_TIMEOUT_MS=10000

# PostgreSQL / Supabase Connection
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/event_booking_dev?schema=public
DIRECT_URL=postgresql://postgres:postgres@localhost:5432/event_booking_dev?schema=public
TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/event_booking_test?schema=public
DB_POOL_MAX=10

# Supabase SDK Configuration (Backend-only — NEVER expose service_role in frontend)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# JWT Configuration (Distinct secrets >= 32 chars)
JWT_ACCESS_SECRET=replace-with-strong-access-secret-at-least-32-characters-long
JWT_REFRESH_SECRET=replace-with-strong-refresh-secret-at-least-32-characters-long
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Cookie & CORS Security
CORS_ORIGIN=http://localhost:5173
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
CSRF_COOKIE_NAME=csrfToken

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_WINDOW_MS=60000
AUTH_RATE_LIMIT_MAX_REQUESTS=5

# Initial Super Admin Seed
SEED_SUPER_ADMIN_NAME=Super Admin
SEED_SUPER_ADMIN_EMAIL=superadmin@eventbooking.local
SEED_SUPER_ADMIN_PASSWORD=ChangeMe!StrongPassword123

# Role-Gated Registration Keys (Minimum 16 chars)
ADMIN_REGISTRATION_KEY=replace-with-strong-admin-registration-key
SUPER_ADMIN_REGISTRATION_KEY=replace-with-strong-super-admin-registration-key

# Cloudinary Event Image Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_FOLDER=incubyte
```

### Frontend (`frontend/.env.example`)

```env
VITE_API_BASE_URL=http://localhost:4000
VITE_APP_NAME=Velora Events
```

---

## 📚 Complete REST API Reference

Base prefix: `http://localhost:<PORT>` (state-changing authenticated cookie requests require `X-CSRF-Token`).

### System & Documentation

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | API & database connectivity health check |
| `GET` | `/api-docs` | Public | Interactive Swagger UI with cookie & CSRF injection |
| `GET` | `/api-docs.json` | Public | Raw OpenAPI 3.0.3 JSON specification |

### Authentication (`/api/auth`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/auth/csrf-token` | Public | Issues CSRF token cookie & JSON token |
| `POST` | `/api/auth/register` | Public *(rate-limited)* | Registers `USER`, or key-verified `ADMIN` / `SUPER_ADMIN` |
| `POST` | `/api/auth/login` | Public *(rate-limited)* | Verifies credentials & sets `HttpOnly` JWT cookies |
| `POST` | `/api/auth/refresh` | Cookie + CSRF | Rotates refresh token & detects token reuse |
| `POST` | `/api/auth/logout` | Cookie + CSRF | Revokes refresh token & clears auth cookies |
| `GET` | `/api/auth/me` | Authenticated | Returns current authenticated user profile |

### User & Account Management (`/api/users`, `/api/admin/users`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/users/me` | Authenticated | Get authenticated user profile |
| `PUT` | `/api/users/me` | Authenticated | Update own name/email (blocks role/status fields) |
| `GET` | `/api/admin/users` | `ADMIN`, `SUPER_ADMIN` | Paginated user listing with search/role/status filters |
| `GET` | `/api/admin/users/:id` | `ADMIN`, `SUPER_ADMIN` | Get full user details by UUID |
| `POST` | `/api/admin/users` | `SUPER_ADMIN` | Create user/admin/super-admin account + audit log |
| `PATCH` | `/api/admin/users/:id/status` | `SUPER_ADMIN` | Activate or deactivate user & revoke active tokens |
| `PATCH` | `/api/admin/users/:id/role` | `SUPER_ADMIN` | Promote or change user role + audit log |

### Event Management (`/api/events`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/events` | Public | Paginated & sorted event listing |
| `GET` | `/api/events/search` | Public | Filter by query, venue, category, date range & price range |
| `GET` | `/api/events/:id` | Public | Fetch single event details |
| `POST` | `/api/events` | `ADMIN`, `SUPER_ADMIN` | Create future event (optional multipart image -> Cloudinary) |
| `PUT` | `/api/events/:id` | `ADMIN`, `SUPER_ADMIN` | Update event details & replace/remove Cloudinary cover |
| `DELETE` | `/api/events/:id` | `ADMIN`, `SUPER_ADMIN` | Delete unbooked event & remove Cloudinary asset |
| `POST` | `/api/events/:id/add-seats` | `ADMIN`, `SUPER_ADMIN` | Atomically increase `totalSeats` and `availableSeats` |

### Ticket Booking & Cancellation (`/api/events/:id/book`, `/api/bookings`, `/api/admin/bookings`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/api/events/:id/book` | Authenticated | Atomic `FOR UPDATE` reservation, price snapshot & seat deduction |
| `GET` | `/api/bookings/me` | Authenticated | Paginated personal booking history |
| `GET` | `/api/bookings/:id` | Owner / `ADMIN` / `SUPER_ADMIN` | Fetch single booking receipt details |
| `POST` | `/api/bookings/:id/cancel` | **Strict Owner Only** | Atomic pre-event cancellation & seat restoration (Rule 12) |
| `GET` | `/api/admin/bookings` | `ADMIN`, `SUPER_ADMIN` | List all platform bookings with status/event/user filters |

### Admin Analytics & Audit Logs (`/api/admin`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard/stats` | `ADMIN`, `SUPER_ADMIN` | Total users, events, confirmed/cancelled bookings, revenue |
| `GET` | `/api/admin/dashboard/revenue` | `ADMIN`, `SUPER_ADMIN` | Event-wise confirmed Decimal revenue & tickets sold |
| `GET` | `/api/admin/dashboard/events` | `ADMIN`, `SUPER_ADMIN` | Event utilization metrics (`bookedSeats`, revenue, counts) |
| `GET` | `/api/admin/audit-logs` | `SUPER_ADMIN` | Paginated audit trail filtered by actor, action, entity & dates |

---

## 📸 Application Screenshots

<div align="center">

| Homepage Hero (`3D Pass`, `PrismaticAura`, `Aceternity Meteors`) | Featured Events & Indian City Hubs |
| :---: | :---: |
| ![Homepage Hero](./docs/screenshots/home-hero.png) | ![Featured Events & Cities](./docs/screenshots/home-events.png) |

| Explore Events (`HeroUI Pills`, `Magic BorderBeam`, `Watermelon Pills`) | Event Details & Seat Availability |
| :---: | :---: |
| ![Explore Events](./docs/screenshots/explore-events.png) | ![Event Details](./docs/screenshots/event-details.png) |

| Key-Gated Role Registration (`USER` / `ADMIN` / `SUPER_ADMIN`) | Interactive OpenAPI / Swagger Docs |
| :---: | :---: |
| ![Role Registration](./docs/screenshots/register-rbac.png) | ![Swagger UI](./docs/screenshots/swagger-api-docs.png) |

| User Dashboard (`USER` Role Overview) | User My Bookings (`USER` Reservations) |
| :---: | :---: |
| ![User Dashboard](./docs/screenshots/user-dashboard.png) | ![User My Bookings](./docs/screenshots/user-bookings.png) |

| Digital Ticket Pass (`Velora Pass` & Receipt) | Admin Overview (`ADMIN` Live Metrics & Charts) |
| :---: | :---: |
| ![Velora Digital Ticket Pass](./docs/screenshots/user-ticket-pass.png) | ![Admin Overview](./docs/screenshots/admin-overview.png) |

| Admin Revenue Analytics (`India Map` & `3D Pillars`) | Admin Event Management (`Cloudinary` + `Seats`) |
| :---: | :---: |
| ![India Revenue Map & 3D Charts](./docs/screenshots/admin-revenue-charts.png) | ![Admin Event Management](./docs/screenshots/admin-events.png) |

| Admin All Bookings (`Event Thumbnails` & `Statuses`) | Super Admin User & Role Governance (`SUPER_ADMIN`) |
| :---: | :---: |
| ![Admin All Bookings](./docs/screenshots/admin-bookings.png) | ![Super Admin User Management](./docs/screenshots/superadmin-users.png) |

| Super Admin Audit Logs (`Immutable Security Trail`) | |
| :---: | :---: |
| ![Super Admin Audit Logs](./docs/screenshots/superadmin-audit-logs.png) | |

</div>

---

## 🧭 Phase-by-Phase Development Structure

Built iteratively across strict modular phases — separating architecture setup, database integrity, core backend APIs, TDD verification, OpenAPI docs, and the interactive React frontend:

| Stage | Phases Covered | Key Deliverables |
|---|---|---|
| **Backend Core & Security** | Phase 1 → Phase 4 | Express 5 ESM setup, strict Zod env validation, Supabase PostgreSQL + Prisma 7 (`CHECK` constraints + seed), HTTP-only JWT cookies + refresh rotation, double-submit CSRF, RBAC (`USER` / `ADMIN` / `SUPER_ADMIN`) |
| **Events, Concurrency & Analytics** | Phase 5 → Phase 8 | Event CRUD & search, Cloudinary (`incubyte` folder) cover storage, `READ COMMITTED` + `SELECT ... FOR UPDATE` atomic seat locking, strict owner cancellation, Admin stats/revenue & `SUPER_ADMIN` audit logs |
| **Hardening, Tests & Docs** | Phase 9 → Phase 12 | Prototype-pollution sanitization, Pino credential redaction, 17 Jest + Supertest suites, OpenAPI 3.0.3 Swagger UI (`/api-docs`), `.env.example` & `.gitignore` hardening |
| **Frontend Platform & UI/UX** | UI Phases 1 → 10 | Light/Dark/System themes, EN/HI/GU localization (`Intl` + `decimal.js`), React Bits `PrismaticAura` & pointer spotlight, Magic UI `BorderBeam`, Aceternity cosmic meteors, HeroUI category pills, Kibo live ticker, ReUI KPI cards, Flowbite timeline, AnimateUI accordions, Glassy surfaces, Spline 3D pass, India SVG Map & 3D Isometric Analytics |

---

## 🧪 Test Report & Verification

### 1. Backend Jest + Supertest Suite (`backend/`)

```bash
cd backend
npm run prisma:test:deploy
npm run prisma:test:constraints
npm test -- --runInBand
```

| Test Scope | Suite Count | Outcome | Verified Coverage Highlights |
|---|---|---|---|
| **Core, Health & Database** | 2 suites | **PASS** | `env.js` strict validation, `ApiResponse`/`ApiError`, `/api/health`, Prisma `TEST_DATABASE_URL` health & model checks |
| **Auth, RBAC, CSRF & Users** | 4 suites | **PASS** | Cookie JWT login, role-key signup (`ADMIN`/`SUPER_ADMIN`), refresh rotation + reuse revocation, `X-CSRF-Token`, `/api/admin/users` RBAC |
| **Events, Booking & Cancellation** | 5 suites | **PASS** | Event CRUD, Cloudinary image upload & MIME filtering, `FOR UPDATE` multi-buyer race conditions, strict owner-only concurrent cancellation |
| **Admin, Security & OpenAPI Docs** | 6 suites | **PASS** | `Decimal` revenue totals, audit logs, prototype-pollution sanitization, Helmet/CORS/rate-limit enforcement, Pino log redaction, Swagger UI |
| **Total (`backend/`)** | **17 / 17 suites** | **84 / 84 tests passing** (`20.651 s`, `0` skipped, `0` failed) | Ran sequentially (`--runInBand`) against `TEST_DATABASE_URL` |

### 2. Frontend Vitest + Vite Production Build (`frontend/`)

```bash
cd frontend
npm test
npm run build
```

| Test File | Tests | Outcome | Verified Coverage Highlights |
|---|---|---|---|
| `tests/theme-and-i18n.test.jsx` | 6 | **PASS** | Light/Dark/System crossfade & storage persistence, `EN`/`HI`/`GU` live translation + INR formatting, custom cursor & snowfall settings |
| `tests/admin-and-mobile.test.jsx` | 4 | **PASS** | Admin seat additions/edit/delete, SuperAdmin user governance & audit logs, mobile nav drawer, India SVG map city click & 3D chart modes |
| `tests/auth-and-routes.test.jsx` | 5 | **PASS** | Credential login with zero browser JWT storage, confirm-password checks, authorization-key verification for `ADMIN`/`SUPER_ADMIN` signup |
| `tests/events-and-booking.test.jsx` | 8 | **PASS** | Debounced search, ticket quantity & `decimal.js` subtotal preview, cancellation flow, Hero/FAQ/Journey sections, React Bits/Magic UI/Watermelon/Aceternity/HeroUI/Kibo/ReUI/Flowbite/AnimateUI/Glassy integrations |
| **Total (`frontend/`)** | **4 / 4 files** | **23 / 23 tests passing** (`0` skipped, `0` failed) | Plus clean Vite v6.4.6 production build (`3251` modules transformed, Gzip + Brotli assets) |

---

## My AI Usage

I used AI tools transparently as engineering accelerators across a structured, phase-by-phase workflow while retaining direct ownership over database invariants, authorization boundaries, and live API verification:

### AI Tools Used & How Each Was Applied

| AI Tool | Role in My Workflow | Concrete Examples |
|---|---|---|
| **ChatGPT** | **Deep Functionality, Features & Workflow Clarification** | Used early in the project to clarify end-to-end ticketing workflows, concurrency edge cases (how `SELECT ... FOR UPDATE` avoids overselling the last seat, strict owner-only cancellation cutoffs), role-gated registration design, and breaking the build into incremental phases (`Phase 1`–`Phase 12`). |
| **Gemini** | **Supabase Database, Repository & Directory Setup** | Used to set up the **Supabase PostgreSQL** pooler (`DATABASE_URL` port `6543`) vs direct migration (`DIRECT_URL` port `5432`) configuration, initialize the monorepo layout (`backend/`, `frontend/`, root `prompts/`), and organize clean module/component folders. |
| **GitHub Copilot** | **Backend Inline Code Auto-Suggestions** | Used inside the editor for inline code auto-suggestions while authoring Express controllers, Zod `.strict()` schemas, Prisma queries, and validation boilerplate across backend modules. |
| **Antigravity AI** | **Testing, Debugging & UI/UX Enhancement** | Used to build and run comprehensive Jest + Supertest unit/integration/concurrency test suites (`84/84` backend tests) and Vitest UI suites (`23/23` frontend tests), diagnose Prisma 7 adapter / CORS / CSRF / port issues, integrate Cloudinary media uploads, and enhance the frontend UI/UX with multi-library visual polish (`React Bits`, `Magic UI`, `Watermelon UI`, `Aceternity UI`, `Hero UI`, `Kibo UI`, `ReUI`, `Flowbite UI`, `Animate UI`, `Glassy UI`, `IndiaRevenueMap`, and 3D analytics). |

### Reflection on How AI Impacted My Workflow

- **Structured velocity without losing control:** Starting with ChatGPT to nail down functional rules and Gemini to organize the Supabase database and folder hierarchy prevented major structural rewrites mid-assessment.
- **Verification caught real integration bugs AI alone cannot guarantee:** Relying on automated tests and real API runs caught subtle issues — such as Prisma 7 `@prisma/adapter-pg` imports, local port conflicts, Swagger/CORS origin headers, and Dark/Light theme contrast edge cases — proving that AI speed works best when paired with strict TDD and real end-to-end checks.
- **Session History Archive:** Unedited AI session exports (redacted solely for credentials, personal info, and local paths) are stored in the single root **[prompts/](./prompts/)** directory ([`prompts/antigravity-session-history.jsonl`](./prompts/antigravity-session-history.jsonl) and [`prompts/README.md`](./prompts/README.md)).
