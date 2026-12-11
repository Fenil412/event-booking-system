import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  MapPin,
  Settings,
  Shield,
  SlidersHorizontal,
  Ticket,
  UserCog,
  XCircle,
} from 'lucide-react';
import { lazy, Suspense } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AnimatedCounter } from '@/components/animations/BackgroundEffects.jsx';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import { EmptyState } from '@/components/common/EmptyState.jsx';
import DashboardStatsGrid from '@/components/dashboard/DashboardStatsGrid.jsx';
import UpcomingCountdownCard from '@/components/dashboard/UpcomingCountdownCard.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { useMyBookings } from '@/hooks/useBookings.js';
import { useEventsList } from '@/hooks/useEvents.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage, ROLES } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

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
  const recommendedQuery = useEventsList({
    page: 1,
    limit: 3,
    upcoming: 'true',
    sortBy: 'date',
    sortOrder: 'asc',
  });
  const recommendedEvents = recommendedQuery.data?.events || [];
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
                value: (
                  <AnimatedCounter
                    value={totalCount}
                    formatter={(val) => formatNumber(val, language)}
                  />
                ),
                icon: Ticket,
                accent: 'indigo',
              },
              {
                title: t('dashboard:user.upcomingBookings'),
                value: (
                  <AnimatedCounter
                    value={upcomingConfirmed.length}
                    formatter={(val) => formatNumber(val, language)}
                  />
                ),
                icon: Calendar,
                accent: 'cyan',
              },
              {
                title: t('dashboard:user.confirmedBookings'),
                value: (
                  <AnimatedCounter
                    value={confirmed.length}
                    formatter={(val) => formatNumber(val, language)}
                  />
                ),
                icon: CheckCircle2,
                accent: 'emerald',
              },
              {
                title: t('dashboard:user.cancelledBookings'),
                value: (
                  <AnimatedCounter
                    value={cancelled.length}
                    formatter={(val) => formatNumber(val, language)}
                  />
                ),
                icon: XCircle,
                accent: 'rose',
              },
            ]}
          />
        )}

        {/* Quick Actions Panel */}
        <section aria-label={t('dashboard:user.quickActionsTitle')}>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
            <SlidersHorizontal className="h-3.5 w-3.5 text-brand-indigo" aria-hidden="true" />
            <span>{t('dashboard:user.quickActionsTitle')}</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                to: '/events',
                icon: Compass,
                title: t('dashboard:user.browseEvents'),
                desc: t('dashboard:user.browseEventsDesc'),
                accent: 'bg-brand-indigo/10 text-brand-indigo',
              },
              {
                to: '/dashboard/profile',
                icon: UserCog,
                title: t('dashboard:user.manageProfile'),
                desc: t('dashboard:user.manageProfileDesc'),
                accent: 'bg-cyan-500/10 text-cyan-500',
              },
              {
                to: '/dashboard/settings',
                icon: Settings,
                title: t('dashboard:user.openSettings'),
                desc: t('dashboard:user.openSettingsDesc'),
                accent: 'bg-violet-500/10 text-violet-500',
              },
            ].map((action) => (
              <Link key={action.to} to={action.to} className="group" data-cursor="card">
                <Card
                  variant="interactive"
                  className="flex h-full items-center gap-3.5 p-4"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${action.accent}`}
                  >
                    <action.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
                      {action.title}
                    </p>
                    <p className="truncate text-xs text-ink-secondary">{action.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-indigo" />
                </Card>
              </Link>
            ))}
          </div>
        </section>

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

        {/* Recommended Upcoming Events (Real Backend Data) */}
        {recommendedEvents.length > 0 ? (
          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>{t('dashboard:user.recommendedTitle')}</CardTitle>
                <p className="mt-1 text-xs text-ink-secondary">
                  {t('dashboard:user.recommendedSubtitle')}
                </p>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/events">
                  <span>{t('dashboard:user.browseEvents')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {recommendedEvents.map((ev) => (
                  <Link
                    key={ev.id}
                    to={`/events/${ev.id}`}
                    data-cursor="card"
                    data-cursor-label="View"
                    className="group flex flex-col overflow-hidden rounded-2xl border border-surface-border bg-surface-secondary transition-all hover:-translate-y-0.5 hover:border-brand-indigo/50"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-muted">
                      <img
                        src={ev.imageUrl || getCategoryImage(ev.category)}
                        alt={ev.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <Badge variant="indigo" className="absolute left-2.5 top-2.5 bg-black/65 text-white backdrop-blur-md">
                        {ev.category}
                      </Badge>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h3 className="line-clamp-1 text-sm font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
                          {ev.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary">
                          <Calendar className="h-3 w-3 text-brand-indigo" aria-hidden="true" />
                          <span>{formatDateTime(ev.date, language)}</span>
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-ink-secondary">
                          <MapPin className="h-3 w-3 text-brand-cyan" aria-hidden="true" />
                          <span className="truncate">{ev.venue}</span>
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-surface-border pt-2.5 text-xs">
                        <span className="font-bold text-ink-primary">
                          {formatCurrency(ev.ticketPrice, language)}
                        </span>
                        <span className="font-medium text-emerald-500">
                          {formatNumber(ev.availableSeats, language)} left
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </>
  );
}
