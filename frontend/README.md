# Velora Events — Frontend Platform

Production-grade, multilingual (`English`, `हिन्दी`, `ગુજરાતી`), theme-aware (`Light`, `Dark`, `System`) React 18 + Vite 6 + Tailwind CSS frontend for the Event Ticket Booking System.

---

## Architecture Overview

```text
frontend/
├── public/assets/                  # Offline fallback SVG event cover artwork
├── tests/                          # Vitest + React Testing Library test suites
├── src/
│   ├── api/                        # Axios instance (HTTP-only cookies, CSRF, refresh) & resource APIs (FormData image upload)
│   ├── assets/icons/               # Vector BrandLogo emblem
│   ├── components/
│   │   ├── admin/                  # AddSeatsDialog, DeleteEventDialog, BookingDetailsModal (with 3D pass), UserDetailsDialog
│   │   ├── animations/             # MagicEffects (AnimatedGradientText, ShimmerButton, SpotlightBackground, MarqueeStrip, Card3D, RevealBlock, ScrollReveal), BackgroundEffects (AuroraBeamsBackground, FloatingGeometricShapes, FestiveSnowfall, AnimatedCounter), SplineTicketShowcase
│   │   ├── bookings/               # BookingCard, DigitalTicketPass (3D holographic pass), BookingStatusBadge, BookingConfirmDialog, CancelBookingDialog
│   │   ├── charts/                 # AnalyticsCharts (Bar, Area, Donut), IndiaRevenueMap (clickable SVG map), Isometric3DChart (3D pillars), AdvancedAnalyticsCharts (Radar, Composed, Scatter, Radial, Treemap)
│   │   ├── common/                 # ThemeSwitcher, LanguageSwitcher, CustomCursor, LordIcon, CopyButton, CommandMenu (Ctrl+K), Pagination, StatCard, EmptyState, ErrorState, ErrorBoundary
│   │   ├── dashboard/              # DashboardStatsGrid, UpcomingCountdownCard
│   │   ├── events/                 # EventCard (Cloudinary imageUrl + fallback), HomeSections (Moods, Discovery, Trending Carousel, CityHubDiscoverySection, Journey, FAQ), EventFilters, EventSkeleton
│   │   ├── forms/                  # FormField, PasswordInput, EventForm (Date/Time split + Cloudinary image upload/preview)
│   │   ├── layout/                 # Footer
│   │   ├── navigation/             # Responsive sticky Navbar with role-aware links, live upcoming count badge & mobile drawer
│   │   └── ui/                     # Accessible Radix/shadcn-style primitives, SelectInput, Shimmer Skeletons (StatGridSkeleton, TableSkeleton, ChartSkeleton), & LibraryShowcasePrimitives (RetroPixelBadge, SmoothSegmentedControl, GlassyCallout)
│   ├── context/                    # AuthContext, ThemeContext
│   ├── hooks/                      # useAuth, useTheme, useLanguage, useDebounce, useEvents, useBookings
│   ├── layouts/                    # PublicLayout, DashboardLayout, AdminLayout
│   ├── locales/                    # Modular i18next JSON namespaces for en, hi, gu
│   ├── pages/
│   │   ├── auth/                   # LoginPage, RegisterPage (USER / key-gated ADMIN / SUPER_ADMIN selector)
│   │   ├── public/                 # HomePage (clickable category strip), ExploreEventsPage, SearchResultsPage, EventDetailsPage, NotFoundPage
│   │   ├── user/                   # UserDashboardPage, MyBookingsPage (event thumbnails), BookingDetailsPage, ProfilePage, SettingsPage
│   │   ├── admin/                  # AdminOverviewPage, AdminEventsPage, AdminBookingsPage (event thumbnails), AdminRevenuePage
│   │   └── superadmin/             # SuperAdminUsersPage, AuditLogsPage
│   ├── routes/                     # AppRoutes (React.lazy + Suspense), ProtectedRoute, RoleBasedRoute
│   ├── services/                   # analyticsService (Decimal.js aggregation for events, categories, scatter & treemap)
│   ├── store/                      # uiStore (Zustand store for sidebar collapse, layout mode, command palette)
│   ├── styles/                     # themes.css (Light/Dark CSS vars + color-scheme), globals.css, animations.css
│   └── utils/                      # cn, constants, formatters (Intl & Decimal.js), indiaGeoData (projected SVG map), validators (Zod)
```

---

## Setup & Installation

### Prerequisites
- Node.js `20+`
- Running backend server (`../backend`, configured on `http://localhost:4000` with `CORS_ORIGIN=http://localhost:5173`)

### 1. Configure Environment Variables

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

## Authentication, Media & Security Model

- **Zero Browser Token Storage:** JWT access and refresh tokens live strictly in backend-issued **HTTP-only cookies** (`withCredentials: true`). No JWTs are written to `localStorage` or `sessionStorage`.
- **Key-Gated Role Signup UI:** `RegisterPage` lets users register as `USER` directly or enter an authorization key for `ADMIN` / `SUPER_ADMIN` onboarding, redirecting directly to `/admin` or `/dashboard` based on verified server role.
- **CSRF Protection:** `axiosInstance.js` reads the `csrfToken` cookie (or fetches `GET /api/auth/csrf-token`) and attaches `X-CSRF-Token` automatically on `POST`, `PUT`, `PATCH`, and `DELETE` requests.
- **Single-Flight Refresh Rotation:** Concurrent `401` responses share one in-flight `POST /api/auth/refresh` promise before retrying failed requests.
- **Cloudinary Image Workflow:** `EventForm.jsx` validates image type/size (`<= 5 MB` JPEG/PNG/WebP/AVIF), previews covers cleanly, and `eventApi.js` sends `FormData` when uploading or replacing event covers. Event artwork displays across Home, Explore, Event Details, Admin Events, My Bookings, All Bookings, and Booking Details.
- **Exact Money Math Preview:** Ticket subtotal previews and analytics rollups use `decimal.js` while backend PostgreSQL remains authoritative.

---

## Data Visualization & Analytics Suite

Lazy-loaded on `/admin` and `/admin/revenue` using real `GET /api/admin/dashboard/revenue` data:
- **India Revenue Geography Map (`IndiaRevenueMap.jsx`):** Accurate lat/lon-projected SVG map of India with interactive city markers and clickable breakdown panels per city.
- **3D Isometric Revenue Pillars (`Isometric3DChart.jsx`):** Interactive 3D SVG extruded bar chart with stage tilt toggle and `Events` / `Categories` switcher.
- **Multi-Chart Analytics (`AnalyticsCharts.jsx` & `AdvancedAnalyticsCharts.jsx`):** Event Revenue `BarChart`, Tickets Sold `AreaChart`, Booking Status `DonutChart`, Category Performance `RadarChart`, Dual-Axis Revenue vs Tickets `ComposedChart`, Price vs Demand Bubble `ScatterChart`, Seat Occupancy `RadialBarChart`, and Category Revenue `Treemap`.

---

## Verification & Bundle Audit Summary

- **Automated Frontend Tests (`npm test`):** **4 test files, 23/23 tests passing** (`theme-and-i18n`, `auth-and-routes`, `events-and-booking` including React Bits/Magic UI/Watermelon/Aceternity/HeroUI/Kibo/Flowbite/AnimateUI/Glassy/ReUI assertions, `admin-and-mobile`).
- **Automated Backend Tests (`npm test -- --runInBand`):** **17 test suites, 84/84 tests passing** across unit, integration, concurrency, RBAC, security, and Swagger suites.
- **Production Build (`npm run build`):** Route-level `React.lazy` + `Suspense` splitting (`AnimatePresence mode="wait"` route transitions) with vendor chunking (`react-vendor`, `query-vendor`, `motion-vendor`, `charts-vendor`, `spline-vendor`, `fx-vendor`, `i18n-vendor`, `ui-vendor`) and Gzip + Brotli precompression via `vite-plugin-compression`.
