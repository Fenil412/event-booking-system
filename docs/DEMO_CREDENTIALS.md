# Demo Reviewer Credentials

Use these pre-configured demo accounts to test **Role-Based Access Control (RBAC)** and live end-to-end flows across the deployed application or local setup without needing to sign up manually.

---

## Pre-Seeded / Reviewer Accounts

| Role | Email | Password | Verified Access & Screens to Test |
|---|---|---|---|
| **USER** *(Member)* | `test@gmail.com` | `1234567890abcABC` | Explore & search events, book tickets atomically, view **User Dashboard** (`/dashboard`), inspect **My Bookings** (`/dashboard/bookings`), copy **Velora Digital Pass** reference, and cancel pre-event bookings |
| **ADMIN** | `testadmin@gmail.com` | `123qweASD` | All Member flows plus **Admin Overview** (`/admin`), **Event Management** (`/admin/events` — create/edit/delete events, add seats, upload Cloudinary covers), **All Bookings** (`/admin/bookings`), and **Revenue Analytics** (`/admin/revenue` — interactive India Revenue Map, 3D Isometric Pillars & Recharts suite) |
| **SUPER_ADMIN** | `superadmintest@gmail.com` | `123qweASDZXC` | Full platform governance plus **User & Role Management** (`/admin/users` — create accounts, change roles, activate/deactivate users) and immutable **Audit Logs** (`/admin/audit-logs`) |

---

## Verification Notes for Reviewers

- **Authentication Architecture:** Login issues short-lived `HttpOnly` JWT cookies (`accessToken`, `refreshToken`) paired with double-submit `X-CSRF-Token` validation and automatic cross-origin `SameSite=None; Secure; Partitioned` support.
- **Role-Based Redirects:** Signing in as `USER` routes directly to `/dashboard`, while signing in as `ADMIN` or `SUPER_ADMIN` routes directly to `/admin`.
- **RBAC Enforcement:** Direct navigation or API calls from a `USER` session to `/admin/*` or `/api/admin/*` are blocked cleanly (`403 Forbidden`), and `ADMIN` sessions cannot alter roles/statuses or read `/api/admin/audit-logs` (`SUPER_ADMIN` only).
