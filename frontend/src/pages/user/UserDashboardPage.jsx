import { ArrowRight, Calendar, CheckCircle2, Shield, Ticket, XCircle } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import { EmptyState } from '@/components/common/EmptyState.jsx';
import DashboardStatsGrid from '@/components/dashboard/DashboardStatsGrid.jsx';
import UpcomingCountdownCard from '@/components/dashboard/UpcomingCountdownCard.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { useMyBookings } from '@/hooks/useBookings.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { ROLES } from '@/utils/constants.js';
import { formatCurrency, formatNumber } from '@/utils/formatters.js';

const BookingStatusDonutChart = lazy(() =>
  import('@/components/charts/AnalyticsCharts.jsx').then((m) => ({
    default: m.BookingStatusDonutChart,
  }))
);

export default function UserDashboardPage() {
  const { t } = useTranslation(['dashboard', 'bookings', 'common']);
  const { user } = useAuth();
  const { language } = useLanguage();
  const isAdmin = user && [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user.role);

  const { data, isLoading } = useMyBookings({ page: 1, limit: 50 });
  const bookings = data?.bookings || [];
  const totalCount = data?.pagination?.total ?? bookings.length;

  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
  const cancelled = bookings.filter((b) => b.status === 'CANCELLED');
  const upcomingConfirmed = confirmed.filter(
    (b) => b.event?.date && new Date(b.event.date).getTime() > Date.now()
  );

  const chartData = [
    { name: t('common:status.confirmed'), value: confirmed.length, color: '#10B981' },
    { name: t('common:status.cancelled'), value: cancelled.length, color: '#F43F5E' },
  ];

  return (
    <>
      <Helmet>
        <title>{`${t('dashboard:sidebar.overview')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('dashboard:user.welcome', { name: user?.name || '' })}
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">{t('dashboard:user.subtitle')}</p>
        </div>

        {isAdmin ? (
          <Card className="border-brand-indigo/35 bg-gradient-to-r from-brand-indigo/10 via-brand-violet/5 to-transparent p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-indigo/20 text-brand-indigo">
                  <Shield className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-ink-primary">
                    {t('dashboard:user.adminBannerTitle')}
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {t('dashboard:user.adminBannerDesc')}
                  </p>
                </div>
              </div>
              <Button size="sm" asChild>
                <Link to="/admin">
                  <span>{t('dashboard:user.openAdminPanel')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>
        ) : null}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : (
          <DashboardStatsGrid
            items={[
              {
                title: t('dashboard:user.totalBookings'),
                value: formatNumber(totalCount, language),
                icon: Ticket,
                accent: 'indigo',
              },
              {
                title: t('dashboard:user.upcomingBookings'),
                value: formatNumber(upcomingConfirmed.length, language),
                icon: Calendar,
                accent: 'cyan',
              },
              {
                title: t('dashboard:user.confirmedBookings'),
                value: formatNumber(confirmed.length, language),
                icon: CheckCircle2,
                accent: 'emerald',
              },
              {
                title: t('dashboard:user.cancelledBookings'),
                value: formatNumber(cancelled.length, language),
                icon: XCircle,
                accent: 'rose',
              },
            ]}
          />
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Suspense fallback={<Skeleton className="h-80 w-full" />}>
              <BookingStatusDonutChart
                title={t('dashboard:user.chartTitle')}
                data={chartData}
              />
            </Suspense>
          </div>

          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{t('dashboard:user.upcomingCountdowns')}</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard/bookings">{t('common:actions.viewDetails')}</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {upcomingConfirmed.length === 0 ? (
                <EmptyState
                  title={t('bookings:messages.emptyTitle')}
                  description={t('bookings:messages.emptyDesc')}
                  action={
                    <Button size="sm" asChild>
                      <Link to="/events">{t('dashboard:sidebar.explore')}</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {upcomingConfirmed.slice(0, 4).map((b) => (
                    <UpcomingCountdownCard key={b.id} booking={b} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t('dashboard:user.recentBookings')}</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/bookings">{t('dashboard:sidebar.myBookings')}</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {bookings.length === 0 ? (
              <p className="text-sm text-ink-secondary">{t('bookings:messages.emptyTitle')}</p>
            ) : (
              <div className="space-y-2.5">
                {bookings.slice(0, 5).map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface-border px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink-primary">
                        {b.event?.name || b.eventId}
                      </p>
                      <p className="text-xs font-mono text-ink-muted">{b.id}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <BookingStatusBadge status={b.status} />
                      <span className="text-sm font-semibold">
                        {formatCurrency(b.totalPrice, language)}
                      </span>
                      <Button variant="ghost" size="sm" asChild>
                        <Link to={`/dashboard/bookings/${b.id}`}>
                          {t('common:actions.viewDetails')}
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
