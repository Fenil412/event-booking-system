import { useQuery } from '@tanstack/react-query';
import { Activity, Calendar, IndianRupee, Ticket, Users } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { adminApi } from '@/api/adminApi.js';
import { EmptyState } from '@/components/common/EmptyState.jsx';
import DashboardStatsGrid from '@/components/dashboard/DashboardStatsGrid.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { analyticsService } from '@/services/analyticsService.js';
import { formatCurrency, formatNumber } from '@/utils/formatters.js';

const EventRevenueBarChart = lazy(() =>
  import('@/components/charts/AnalyticsCharts.jsx').then((m) => ({
    default: m.EventRevenueBarChart,
  }))
);
const TicketsSoldAreaChart = lazy(() =>
  import('@/components/charts/AnalyticsCharts.jsx').then((m) => ({
    default: m.TicketsSoldAreaChart,
  }))
);
const BookingStatusDonutChart = lazy(() =>
  import('@/components/charts/AnalyticsCharts.jsx').then((m) => ({
    default: m.BookingStatusDonutChart,
  }))
);
const IndiaRevenueMap = lazy(() =>
  import('@/components/charts/IndiaRevenueMap.jsx').then((m) => ({
    default: m.IndiaRevenueMap,
  }))
);
const Isometric3DRevenueChart = lazy(() =>
  import('@/components/charts/Isometric3DChart.jsx').then((m) => ({
    default: m.Isometric3DRevenueChart,
  }))
);
const CategoryRadarChart = lazy(() =>
  import('@/components/charts/AdvancedAnalyticsCharts.jsx').then((m) => ({
    default: m.CategoryRadarChart,
  }))
);
const CategoryOccupancyRadialChart = lazy(() =>
  import('@/components/charts/AdvancedAnalyticsCharts.jsx').then((m) => ({
    default: m.CategoryOccupancyRadialChart,
  }))
);

export default function AdminOverviewPage() {
  const { t } = useTranslation(['admin', 'common']);
  const { language } = useLanguage();

  const statsQuery = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: ({ signal }) => adminApi.getDashboardStats(signal),
    staleTime: 20_000,
  });

  const revenueQuery = useQuery({
    queryKey: ['admin', 'revenue', { page: 1, limit: 100 }],
    queryFn: ({ signal }) => adminApi.getRevenue({ page: 1, limit: 100 }, signal),
    staleTime: 20_000,
  });

  const healthQuery = useQuery({
    queryKey: ['system', 'health'],
    queryFn: ({ signal }) => adminApi.getHealth(signal),
    staleTime: 60_000,
  });

  const stats = statsQuery.data?.stats;
  const revenueEvents = revenueQuery.data?.events || [];

  const barData = analyticsService.buildEventRevenueChartData(revenueEvents.slice(0, 10));
  const categoryAnalytics = analyticsService.buildCategoryAnalytics(revenueEvents);
  const statusData = analyticsService.buildBookingStatusChartData(stats).map((item) => ({
    ...item,
    name: t(`common:status.${item.name.toLowerCase()}`),
  }));

  return (
    <>
      <Helmet>
        <title>{`${t('admin:overview.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('admin:overview.title')}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{t('admin:overview.subtitle')}</p>
          </div>
          {healthQuery.data ? (
            <Badge variant="success">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>API & DB: {healthQuery.data.status || 'ok'}</span>
            </Badge>
          ) : null}
        </div>

        {statsQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : statsQuery.isError ? (
          <EmptyState
            title={t('common:errors.generic')}
            action={
              <Button variant="outline" onClick={() => statsQuery.refetch()}>
                {t('common:actions.retry')}
              </Button>
            }
          />
        ) : (
          <DashboardStatsGrid
            items={[
              {
                title: t('admin:overview.totalUsers'),
                value: formatNumber(stats?.totalUsers ?? 0, language),
                subtitle: t('admin:overview.activeUsers', {
                  count: formatNumber(stats?.activeUsers ?? 0, language),
                }),
                icon: Users,
                accent: 'indigo',
              },
              {
                title: t('admin:overview.totalEvents'),
                value: formatNumber(stats?.totalEvents ?? 0, language),
                subtitle: t('admin:overview.upcomingEvents', {
                  count: formatNumber(stats?.upcomingEvents ?? 0, language),
                }),
                icon: Calendar,
                accent: 'cyan',
              },
              {
                title: t('admin:overview.totalBookings'),
                value: formatNumber(stats?.totalBookings ?? 0, language),
                subtitle: t('admin:overview.confirmedCancelled', {
                  confirmed: formatNumber(stats?.confirmedBookings ?? 0, language),
                  cancelled: formatNumber(stats?.cancelledBookings ?? 0, language),
                }),
                icon: Ticket,
                accent: 'amber',
              },
              {
                title: t('admin:overview.totalRevenue'),
                value: formatCurrency(stats?.totalRevenue ?? '0', language),
                subtitle: t('admin:overview.ticketsSold', {
                  count: formatNumber(stats?.totalTicketsSold ?? 0, language),
                }),
                icon: IndianRupee,
                accent: 'emerald',
              },
            ]}
          />
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <EventRevenueBarChart
              title={t('admin:overview.revenueChartTitle')}
              data={barData}
            />
          </Suspense>

          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <TicketsSoldAreaChart
              title={t('admin:overview.ticketsChartTitle')}
              data={barData}
            />
          </Suspense>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <BookingStatusDonutChart
              title={t('admin:overview.bookingStatusChartTitle')}
              data={statusData}
            />
          </Suspense>

          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <CategoryRadarChart
              title={t('admin:charts.radarTitle')}
              data={categoryAnalytics}
            />
          </Suspense>
        </div>

        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <IndiaRevenueMap revenueEvents={revenueEvents} />
        </Suspense>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Suspense fallback={<Skeleton className="h-96 w-full" />}>
            <Isometric3DRevenueChart
              revenueEvents={revenueEvents}
              title={t('admin:charts.isometric3dTitle')}
              subtitle={t('admin:charts.isometric3dSubtitle')}
            />
          </Suspense>

          <Suspense fallback={<Skeleton className="h-96 w-full" />}>
            <CategoryOccupancyRadialChart
              title={t('admin:charts.radialTitle')}
              data={categoryAnalytics}
            />
          </Suspense>
        </div>
      </div>
    </>
  );
}
