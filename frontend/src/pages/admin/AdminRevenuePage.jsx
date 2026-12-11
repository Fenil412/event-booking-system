import { useQuery } from '@tanstack/react-query';
import { Calendar, IndianRupee, Ticket } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { adminApi } from '@/api/adminApi.js';
import { EmptyState, ErrorState, Pagination, StatCard } from '@/components/common/EmptyState.jsx';
import { Input, Label } from '@/components/ui/Input.jsx';
import Skeleton, { ChartSkeleton, TableSkeleton } from '@/components/ui/Skeleton.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrapper,
} from '@/components/ui/Table.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { analyticsService } from '@/services/analyticsService.js';
import { formatCurrency, formatDate, formatNumber } from '@/utils/formatters.js';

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
const RevenueTicketsComposedChart = lazy(() =>
  import('@/components/charts/AdvancedAnalyticsCharts.jsx').then((m) => ({
    default: m.RevenueTicketsComposedChart,
  }))
);
const PriceDemandScatterChart = lazy(() =>
  import('@/components/charts/AdvancedAnalyticsCharts.jsx').then((m) => ({
    default: m.PriceDemandScatterChart,
  }))
);
const CategoryOccupancyRadialChart = lazy(() =>
  import('@/components/charts/AdvancedAnalyticsCharts.jsx').then((m) => ({
    default: m.CategoryOccupancyRadialChart,
  }))
);
const CategoryRevenueTreemap = lazy(() =>
  import('@/components/charts/AdvancedAnalyticsCharts.jsx').then((m) => ({
    default: m.CategoryRevenueTreemap,
  }))
);
const CategoryRadarChart = lazy(() =>
  import('@/components/charts/AdvancedAnalyticsCharts.jsx').then((m) => ({
    default: m.CategoryRadarChart,
  }))
);

export default function AdminRevenuePage() {
  const { t } = useTranslation(['admin', 'events', 'common']);
  const { language } = useLanguage();
  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const query = useQuery({
    queryKey: ['admin', 'revenue-page', { page, startDate, endDate }],
    queryFn: ({ signal }) =>
      adminApi.getRevenue(
        {
          page,
          limit: 10,
          sortBy: 'revenue',
          sortOrder: 'desc',
          ...(startDate
            ? { startDate: new Date(`${startDate}T00:00:00.000Z`).toISOString() }
            : {}),
          ...(endDate
            ? { endDate: new Date(`${endDate}T23:59:59.999Z`).toISOString() }
            : {}),
        },
        signal
      ),
  });

  const allEventsQuery = useQuery({
    queryKey: ['admin', 'revenue-all', { startDate, endDate }],
    queryFn: ({ signal }) =>
      adminApi.getRevenue(
        {
          page: 1,
          limit: 100,
          sortBy: 'revenue',
          sortOrder: 'desc',
          ...(startDate
            ? { startDate: new Date(`${startDate}T00:00:00.000Z`).toISOString() }
            : {}),
          ...(endDate
            ? { endDate: new Date(`${endDate}T23:59:59.999Z`).toISOString() }
            : {}),
        },
        signal
      ),
  });

  const summary = query.data?.summary;
  const events = query.data?.events || [];
  const allRevenueEvents = allEventsQuery.data?.events || events;
  const pagination = query.data?.pagination;
  const chartData = analyticsService.buildEventRevenueChartData(events);
  const categoryAnalytics = analyticsService.buildCategoryAnalytics(allRevenueEvents);
  const scatterData = analyticsService.buildPriceDemandScatterData(allRevenueEvents);
  const treemapData = analyticsService.buildTreemapData(allRevenueEvents);

  return (
    <>
      <Helmet>
        <title>{`${t('admin:revenue.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('admin:revenue.title')}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{t('admin:revenue.subtitle')}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div>
              <Label className="text-xs text-ink-secondary">
                {t('events:explore.filters.startDate')}
              </Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-ink-secondary">
                {t('events:explore.filters.endDate')}
              </Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="mt-1"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title={t('admin:revenue.summaryRevenue')}
            value={formatCurrency(summary?.totalRevenue ?? '0', language)}
            icon={IndianRupee}
            accent="emerald"
          />
          <StatCard
            title={t('admin:revenue.summaryTickets')}
            value={formatNumber(summary?.totalTicketsSold ?? 0, language)}
            icon={Ticket}
            accent="indigo"
          />
          <StatCard
            title={t('admin:revenue.summaryEvents')}
            value={formatNumber(summary?.totalEvents ?? 0, language)}
            icon={Calendar}
            accent="cyan"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Suspense fallback={<ChartSkeleton />}>
            <EventRevenueBarChart
              title={t('admin:overview.revenueChartTitle')}
              data={chartData}
            />
          </Suspense>
          <Suspense fallback={<ChartSkeleton />}>
            <TicketsSoldAreaChart
              title={t('admin:overview.ticketsChartTitle')}
              data={chartData}
            />
          </Suspense>
        </div>

        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <IndiaRevenueMap revenueEvents={allRevenueEvents} />
        </Suspense>

        <Suspense fallback={<ChartSkeleton className="h-96" />}>
          <Isometric3DRevenueChart
            revenueEvents={allRevenueEvents}
            title={t('admin:charts.isometric3dTitle')}
            subtitle={t('admin:charts.isometric3dSubtitle')}
          />
        </Suspense>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Suspense fallback={<ChartSkeleton />}>
            <RevenueTicketsComposedChart
              title={t('admin:charts.composedTitle')}
              data={chartData}
            />
          </Suspense>
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <PriceDemandScatterChart
              title={t('admin:charts.scatterTitle')}
              data={scatterData}
            />
          </Suspense>
        </div>

        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <CategoryRevenueTreemap
            title={t('admin:charts.treemapTitle')}
            data={treemapData}
          />
        </Suspense>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <CategoryOccupancyRadialChart
              title={t('admin:charts.radialTitle')}
              data={categoryAnalytics}
            />
          </Suspense>
          <Suspense fallback={<Skeleton className="h-80 w-full" />}>
            <CategoryRadarChart
              title={t('admin:charts.radarTitle')}
              data={categoryAnalytics}
            />
          </Suspense>
        </div>

        {query.isLoading ? (
          <TableSkeleton rows={5} />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : events.length === 0 ? (
          <EmptyState variant="events" title={t('admin:revenue.noData')} />
        ) : (
          <TableWrapper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{t('events:details.eventCode')}</TableHeaderCell>
                  <TableHeaderCell>{t('events:details.dateTime')}</TableHeaderCell>
                  <TableHeaderCell>{t('events:details.ticketPrice')}</TableHeaderCell>
                  <TableHeaderCell>{t('admin:revenue.summaryTickets')}</TableHeaderCell>
                  <TableHeaderCell>{t('admin:revenue.summaryRevenue')}</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {events.map((ev) => (
                  <TableRow key={ev.eventId}>
                    <TableCell>
                      <div className="font-semibold">{ev.name}</div>
                      <div className="font-mono text-xs text-ink-muted">{ev.eventCode}</div>
                    </TableCell>
                    <TableCell className="text-xs text-ink-secondary">
                      {formatDate(ev.date, language)}
                    </TableCell>
                    <TableCell>{formatCurrency(ev.ticketPrice, language)}</TableCell>
                    <TableCell>{formatNumber(ev.ticketsSold, language)}</TableCell>
                    <TableCell className="font-bold text-emerald-500">
                      {formatCurrency(ev.revenue, language)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableWrapper>
        )}

        {pagination ? (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        ) : null}
      </div>
    </>
  );
}
