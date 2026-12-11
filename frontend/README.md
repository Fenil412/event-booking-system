# Velora Events — Frontend Platform

Production-grade, multilingual (`English`, `हिन्दी`, `ગુજરાતી`), theme-aware (`Light`, `Dark`, `System`) React 18 + Vite + Tailwind CSS frontend for the Event Ticket Booking System.

---

## Architecture Overview

```text
frontend/
├── public/assets/                  # Local fallback SVG event cover artwork
├── tests/                          # Vitest + React Testing Library test suites
├── src/
│   ├── api/                        # Axios instance (HTTP-only cookies, CSRF, single-flight refresh) & resource APIs
│   ├── assets/icons/               # Vector BrandLogo emblem
│   ├── components/
│   │   ├── admin/                  # AddSeatsDialog, DeleteEventDialog, BookingDetailsModal, UserDetailsDialog
│   │   ├── animations/             # MagicEffects (AnimatedGradientText, ShimmerButton, SpotlightBackground, MarqueeStrip, Card3D, RevealBlock)
│   │   ├── bookings/               # BookingCard, BookingStatusBadge, BookingConfirmDialog, CancelBookingDialog
│   │   ├── charts/                 # Theme-aware Recharts visualizations (Bar, Area, Donut)
│   │   ├── common/                 # ThemeSwitcher, LanguageSwitcher, CommandMenu (Ctrl+K), Pagination, StatCard, EmptyState, ErrorBoundary
│   │   ├── dashboard/              # DashboardStatsGrid, UpcomingCountdownCard
│   │   ├── events/                 # EventCard, EventFilters, EventSkeleton
│   │   ├── forms/                  # FormField, PasswordInput, EventForm
│   │   ├── layout/                 # Footer
│   │   ├── navigation/             # Responsive sticky Navbar with mobile drawer
│   │   └── ui/                     # Accessible Radix/shadcn-style primitives (Avatar, Badge, Button, Card, Dialog, DropdownMenu, Input, Popover, Select, Skeleton, Switch, Table, Tabs, Tooltip)
│   ├── context/                    # AuthContext, ThemeContext
│   ├── hooks/                      # useAuth, useTheme, useLanguage, useDebounce, useEvents, useBookings
│   ├── layouts/                    # PublicLayout, DashboardLayout, AdminLayout
│   ├── locales/                    # Modular i18next JSON namespaces for en, hi, gu
│   ├── pages/
│   │   ├── auth/                   # LoginPage, RegisterPage
│   │   ├── public/                 # HomePage, ExploreEventsPage, SearchResultsPage, EventDetailsPage, NotFoundPage
│   │   ├── user/                   # UserDashboardPage, MyBookingsPage, BookingDetailsPage, ProfilePage, SettingsPage
│   │   ├── admin/                  # AdminOverviewPage, AdminEventsPage, AdminBookingsPage, AdminRevenuePage
│   │   └── superadmin/             # SuperAdminUsersPage, AuditLogsPage
│   ├── routes/                     # AppRoutes (React.lazy + Suspense), ProtectedRoute, RoleBasedRoute
│   ├── services/                   # analyticsService (Decimal.js aggregation)
│   ├── store/                      # uiStore (Zustand store for sidebar collapse, layout mode, command palette)
│   ├── styles/                     # themes.css (CSS variables), globals.css, animations.css
│   └── utils/                      # cn, constants, formatters (Intl & Decimal.js), validators (Zod)
```

---

## Setup & Installation

### Prerequisites
- Node.js 20+
- Running backend server (`../backend`, configured on `http://localhost:4000` with `CORS_ORIGIN=http://localhost:5173`)

### 1. Configure Environment Variables
Copy the example environment file:

```bash
cd frontend
cp .env.example .env
```

`frontend/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:4000
VITE_APP_NAME=Velora Events
```

### 2. Install & Run
```bash
npm install
npm run dev
```

App URL: `http://localhost:5173`

### 3. Test & Production Build
```bash
npm test
npm run build
npm run preview
```

---

## Authentication & Security Model

- **Zero Browser Token Storage:** JWT access and refresh tokens live strictly in backend-issued **HTTP-only cookies** (`withCredentials: true`). No JWTs are written to `localStorage` or `sessionStorage` (storage is used only for non-sensitive UI preferences: `velora_theme`, `velora_lang`, and optional `velora_remember_email`).
- **CSRF Protection:** `axiosInstance.js` reads the `csrfToken` cookie (or fetches `GET /api/auth/csrf-token`) and attaches `X-CSRF-Token` automatically on `POST`, `PUT`, `PATCH`, and `DELETE` requests.
- **Single-Flight Refresh Rotation:** Concurrent `401` responses share one in-flight `POST /api/auth/refresh` promise before retrying failed requests, or clear auth state cleanly on terminal failure.
- **Exact Money Math Preview:** Ticket subtotal previews and client-side analytics rollups use `decimal.js`; final authoritative totals come directly from the backend PostgreSQL transaction.

---

## Completed Backend API Integrations

| Area | Endpoints Integrated |
| --- | --- |
| Auth & CSRF | `GET /api/auth/csrf-token`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/refresh`, `GET /api/auth/me` |
| Profile | `GET /api/users/me`, `PUT /api/users/me` |
| Public Events | `GET /api/events`, `GET /api/events/search`, `GET /api/events/:id` |
| Admin Events | `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` |
| Bookings | `POST /api/events/:id/book`, `GET /api/bookings/me`, `GET /api/bookings/:id`, `POST /api/bookings/:id/cancel`, `GET /api/admin/bookings` |
| Admin Analytics | `GET /api/admin/dashboard/stats`, `GET /api/admin/dashboard/revenue`, `GET /api/admin/dashboard/events` |
| Super Admin | `GET /api/admin/users`, `GET /api/admin/users/:id`, `POST /api/admin/users`, `PATCH /api/admin/users/:id/status`, `PATCH /api/admin/users/:id/role`, `GET /api/admin/audit-logs` |

---

## UI Libraries & Component Usage Report

To maintain a single coherent design system without CSS/style conflicts, interactive primitives, animations, and charts are unified around CSS variables (`src/styles/themes.css`) and Tailwind CSS:

- **shadcn/ui patterns + Radix UI** (`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-select`, `@radix-ui/react-popover`, `@radix-ui/react-tabs`, `@radix-ui/react-slot`, `class-variance-authority`, `clsx`, `tailwind-merge`): Accessible `Button`, `Dialog`, `DropdownMenu`, `Select`, `Tabs`, and `Popover` components (`src/components/ui/`).
- **Tailwind CSS + DaisyUI (`base: false`)**: Responsive utilities, dark/light class tokens, and theme-aware surfaces.
- **Framer Motion** (`framer-motion`): Page/drawer/navbar entrance transitions (`MotionConfig reducedMotion="user"`), hero/card reveal blocks, and spring-animated interactive primitives (`src/components/animations/MagicEffects.jsx`, `Navbar.jsx`).
- **Magic UI / Aceternity UI / React Bits / Glassy UI patterns** (`src/components/animations/MagicEffects.jsx` & CSS utilities): `AnimatedGradientText`, `ShimmerButton`, `SpotlightBackground`, `MarqueeStrip`, `Card3D` perspective hover tilt, and `.glass-panel` sticky blur panels.
- **cmdk** (`cmdk`): Keyboard-triggered global command palette (`Ctrl+K` / `Cmd+K`) in `src/components/common/CommandMenu.jsx`.
- **Recharts** (`recharts`): Dynamic theme-aware `BarChart`, `AreaChart`, and `PieChart` (donut) visualizations in `src/components/charts/AnalyticsCharts.jsx`, lazy-loaded only on dashboard/analytics routes.
- **Sonner** (`sonner`): Theme-synchronized toast notifications configured in `src/App.jsx`.
- **Lucide React** (`lucide-react`): Consistent crisp vector iconography across all public, user, and admin interfaces.
- **i18next + react-i18next**: Complete runtime switching (`en`, `hi`, `gu`) across 6 namespaces (`common`, `auth`, `events`, `bookings`, `dashboard`, `admin`) paired with `Intl.DateTimeFormat` and `Intl.NumberFormat` (INR).

---

## Verification & Bundle Audit Summary

- **Automated Tests (`npm test`):** `4` test files, `13` tests passing (`theme-and-i18n`, `auth-and-routes`, `events-and-booking`, `admin-and-mobile`).
- **Production Build (`npm run build`):** Route-level `React.lazy` + `Suspense` code splitting with vendor chunking (`react-vendor`, `query-vendor`, `motion-vendor`, `charts-vendor`, `i18n-vendor`, `ui-vendor`) and gzip/brotli precompression via `vite-plugin-compression`.
  - Largest lazy vendor chunk (`charts-vendor`, Recharts) is isolated strictly to dashboard/analytics views (`116.84 kB` gzip / `92.70 kB` brotli).
  - Core React vendor (`58.00 kB` gzip) and CSS (`12.50 kB` gzip) keep initial public landing payloads lean.
