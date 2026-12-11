# Phase 1 — Frontend Codebase & Visual Audit Report

**Date:** 2026-12-11  
**Scope:** Complete read-through and verification of `frontend/src/` components, styles, routes, hooks, localization, responsiveness (`360px`–`1440px`), and Light/Dark theme consistency. All existing backend APIs, HTTP-only cookie + CSRF security, and RBAC rules remain untouched.

---

## 1. Baseline Build & Test Health (Pre-Phase-2 Verified Baseline)
- **Automated Tests (`vitest run`):** `4` test files, `17/17` tests passing (`theme-and-i18n.test.jsx`, `auth-and-routes.test.jsx`, `events-and-booking.test.jsx`, `admin-and-mobile.test.jsx`).
- **Production Bundle (`vite build`):** Clean build (`0` warnings/errors after `lottie-web` -> `lottie_light` alias); isolated chunks for `react-vendor`, `query-vendor`, `motion-vendor`, `charts-vendor`, `spline-vendor`, `fx-vendor`, `i18n-vendor`, and `ui-vendor`.

---

## 2. Theme Contrast & Focus-Ring Audit (`Light` & `Dark`)

| File / Area | Observed Issue | Target Phase |
|---|---|---|
| `src/styles/themes.css` | Semantic tokens (`--success`, `--warning`, `--error`, `--info`, `--ring-focus`, `--surface-elevated`) are not yet centralized as CSS custom properties; components rely on ad-hoc Tailwind utility shades (`emerald-500`, `rose-500`, `amber-500`). | **Phase 2** |
| `src/pages/superadmin/SuperAdminUsersPage.jsx` | Role and status `<select>` controls (`lines 151–176`) omit `focus:outline-none focus:ring-2 focus:ring-brand-indigo`, producing inconsistent keyboard focus indicators compared to `<Input>`. | **Phase 4 / 7** |
| `src/components/events/EventFilters.jsx`, `src/pages/user/MyBookingsPage.jsx`, `src/components/events/HomeSections.jsx` | Native `<select>` controls are styled inline individually rather than sharing a single accessible form-select pattern or Radix `Select` / consistent `Input`-matched class helper. | **Phase 4** |
| `src/components/ui/Skeleton.jsx` | Uses `animate-pulse` flat tint instead of a diagonal light-sweep shimmer effect across loading cards, tables, and charts. | **Phase 9** |
| `src/components/animations/SplineTicketShowcase.jsx` & `src/components/common/LordIcon.jsx` | `LordIcon.jsx` currently renders a single rounded box Lottie vector ring; `SplineTicketShowcase.jsx` renders interactive `@splinetool/react-spline` only if `VITE_SPLINE_SCENE_URL` is configured in `.env`. | **Phase 3** |

---

## 3. Mobile Overflow (`360px`–`430px`) & Responsive Audit

| Component / Page | Observed Behavior | Action Needed | Target Phase |
|---|---|---|---|
| `src/components/navigation/Navbar.jsx` | Desktop exposes `Ctrl+K` quick command search trigger, but `md:hidden` header omits a quick-search icon button, limiting mobile discoverability. | Add compact mobile Search button triggering `setCommandMenuOpen(true)`. | **Phase 4** |
| `src/pages/superadmin/SuperAdminUsersPage.jsx` | Filter bar uses `min-w-[220px]` on search + auto-width `<select>` elements; on `360px` screens, selects should span full width (`w-full sm:w-auto`). | Make filter controls full-width cleanly on `< sm` breakpoints. | **Phase 7** |
| `src/pages/user/MyBookingsPage.jsx` | Search (`min-w-[220px]`), status `<select>`, and Table/Card view switcher share a single `flex-wrap` row; `<select>` can wrap awkwardly on `< 380px` phones. | Make status `<select>` responsive (`flex-1 sm:flex-none`) cleanly. | **Phase 7** |
| `src/pages/admin/AdminRevenuePage.jsx` | Date filter inputs (`Start Date`, `End Date`) use `flex-wrap`; on very narrow widths (`360px`), pairing via `grid-cols-1 sm:grid-cols-2` guarantees flush widths. | Refine responsive filter grid sizing. | **Phase 7** |
| `src/components/ui/Table.jsx` | `TableWrapper` properly enforces `overflow-x-auto`, preventing horizontal body overflow across Admin/User tables, though header cells lack interactive sort indicators. | Add optional sortable column indicators and mobile scroll hint. | **Phase 4** |

---

## 4. Direct Interactive UX & Master Prompt Gaps Found

1. **Continuous Right-to-Left Clickable Category Marquee (`MagicEffects.jsx` + `HomePage.jsx`):**
   - `HomePage.jsx` currently passes items without `animated`, keeping `MarqueeStrip` static. Needs `animated = true` with smooth continuous right-to-left CSS `animate-marquee` loop, left/right gradient edge masks, instant pause on hover/focus (`group-hover:[animation-play-state:paused]`), and working `<Link>` category filtering. **(Phase 5)**
2. **Custom Desktop Cursor (`CustomCursor.jsx`):**
   - Checks `matchMedia('(pointer: fine)')`, which resolves `false` on Windows touchscreen-capable laptops. Must evaluate `(any-pointer: fine)` and only suppress on touch `pointerdown`/`touchstart` events, while supporting contrast ring/dot visibility and subtle interactive labels (`View`, `Book`, `Zoom`, `Explore`). **(Phase 6)**
3. **Missing Sections & Internal Page Enhancements:**
   - Homepage needs **Events Near You / City Hub** quick discovery chips (`Mumbai`, `New Delhi`, `Bengaluru`, `Ahmedabad`, etc.) + staggered `whileInView` reveals. **(Phase 5)**
   - `UserDashboardPage.jsx` lacks **AnimatedCounter** values, **Quick Actions**, and real backend **Recommended Upcoming Events**. **(Phase 7)**
   - `AppRoutes.jsx` uses `<motion.div>` enter-only without `AnimatePresence mode="wait"` exit transitions; `BookingDetailsPage.jsx` lacks a 3D Digital Ticket pass card & UUID copy button. **(Phase 4 & 8)**
   - **i18n Completeness:** New strings across `HomeSections.jsx`, `EventCard.jsx` (`Selling Fast`), `AdminEventsPage.jsx`, and `SettingsPage.jsx` need full `hi` and `gu` translation keys in `src/locales/`. **(Phase 10)**
