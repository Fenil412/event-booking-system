import { motion } from 'framer-motion';
import { Suspense, lazy } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { PageLoader } from '@/components/ui/Skeleton.jsx';
import AdminLayout from '@/layouts/AdminLayout.jsx';
import { DashboardLayout } from '@/layouts/DashboardLayout.jsx';
import PublicLayout from '@/layouts/PublicLayout.jsx';
import ProtectedRoute from '@/routes/ProtectedRoute.jsx';
import RoleBasedRoute from '@/routes/RoleBasedRoute.jsx';
import { ROLES } from '@/utils/constants.js';

const HomePage = lazy(() => import('@/pages/public/HomePage.jsx'));
const ExploreEventsPage = lazy(() => import('@/pages/public/ExploreEventsPage.jsx'));
const SearchResultsPage = lazy(() => import('@/pages/public/SearchResultsPage.jsx'));
const EventDetailsPage = lazy(() => import('@/pages/public/EventDetailsPage.jsx'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage.jsx'));

const LoginPage = lazy(() => import('@/pages/auth/LoginPage.jsx'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage.jsx'));

const UserDashboardPage = lazy(() => import('@/pages/user/UserDashboardPage.jsx'));
const MyBookingsPage = lazy(() => import('@/pages/user/MyBookingsPage.jsx'));
const BookingDetailsPage = lazy(() => import('@/pages/user/BookingDetailsPage.jsx'));
const ProfilePage = lazy(() => import('@/pages/user/ProfilePage.jsx'));
const SettingsPage = lazy(() => import('@/pages/user/SettingsPage.jsx'));

const AdminOverviewPage = lazy(() => import('@/pages/admin/AdminOverviewPage.jsx'));
const AdminEventsPage = lazy(() => import('@/pages/admin/AdminEventsPage.jsx'));
const AdminBookingsPage = lazy(() => import('@/pages/admin/AdminBookingsPage.jsx'));
const AdminRevenuePage = lazy(() => import('@/pages/admin/AdminRevenuePage.jsx'));

const SuperAdminUsersPage = lazy(() => import('@/pages/superadmin/SuperAdminUsersPage.jsx'));
const AuditLogsPage = lazy(() => import('@/pages/superadmin/AuditLogsPage.jsx'));

export function AppRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<PageLoader />}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0.92, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        <Routes location={location}>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/events" element={<ExploreEventsPage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<UserDashboardPage />} />
            <Route path="bookings" element={<MyBookingsPage />} />
            <Route path="bookings/:id" element={<BookingDetailsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
            <Route path="revenue" element={<AdminRevenuePage />} />

            <Route element={<RoleBasedRoute allowedRoles={[ROLES.SUPER_ADMIN]} />}>
              <Route path="users" element={<SuperAdminUsersPage />} />
              <Route path="audit-logs" element={<AuditLogsPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
      </motion.div>
    </Suspense>
  );
}

export default AppRoutes;
