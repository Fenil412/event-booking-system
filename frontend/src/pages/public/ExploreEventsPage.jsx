import { AnimatePresence, motion } from 'framer-motion';
import { CalendarSearch } from 'lucide-react';
import { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, Pagination } from '@/components/common/EmptyState.jsx';
import EventCard from '@/components/events/EventCard.jsx';
import EventFilters from '@/components/events/EventFilters.jsx';
import EventSkeletonGrid from '@/components/events/EventSkeleton.jsx';
import Button from '@/components/ui/Button.jsx';
import {
  GlassySurface,
  HeroCategoryPills,
  KiboLiveTicker,
} from '@/components/ui/LibraryShowcasePrimitives.jsx';
import { useDebounce } from '@/hooks/useDebounce.js';
import { useEventsList, useEventsSearch } from '@/hooks/useEvents.js';
import useUiStore from '@/store/uiStore.js';
import { EVENT_CATEGORIES } from '@/utils/constants.js';

export function ExploreEventsPage({ isSearchPage = false }) {
  const { t } = useTranslation(['events', 'common']);
  const [searchParams, setSearchParams] = useSearchParams();
  const layout = useUiStore((s) => s.eventsLayout);
  const setLayout = useUiStore((s) => s.setEventsLayout);

  const filters = useMemo(
    () => ({
      q: searchParams.get('q') || '',
      venue: searchParams.get('venue') || '',
      category: searchParams.get('category') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      startDate: searchParams.get('startDate') || '',
      endDate: searchParams.get('endDate') || '',
      upcoming: searchParams.get('upcoming') || '',
      sortBy: searchParams.get('sortBy') || 'date',
      sortOrder: searchParams.get('sortOrder') || 'asc',
      page: Number(searchParams.get('page') || 1),
    }),
    [searchParams]
  );

  const debouncedQ = useDebounce(filters.q, 350);
  const debouncedVenue = useDebounce(filters.venue, 350);

  const hasSearchFilters = Boolean(
    debouncedQ ||
      debouncedVenue ||
      filters.category ||
      filters.minPrice ||
      filters.maxPrice ||
      filters.startDate ||
      filters.endDate
  );

  const queryParams = useMemo(
    () => ({
      page: filters.page,
      limit: 9,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      ...(filters.upcoming ? { upcoming: filters.upcoming } : {}),
      ...(debouncedQ ? { q: debouncedQ } : {}),
      ...(debouncedVenue ? { venue: debouncedVenue } : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.minPrice ? { minPrice: filters.minPrice } : {}),
      ...(filters.maxPrice ? { maxPrice: filters.maxPrice } : {}),
      ...(filters.startDate
        ? { startDate: new Date(`${filters.startDate}T00:00:00.000Z`).toISOString() }
        : {}),
      ...(filters.endDate
        ? { endDate: new Date(`${filters.endDate}T23:59:59.999Z`).toISOString() }
        : {}),
    }),
    [filters, debouncedQ, debouncedVenue]
  );

  const searchQuery = useEventsSearch(queryParams, hasSearchFilters);
  const listQuery = useEventsList(
    {
      page: filters.page,
      limit: 9,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      ...(filters.upcoming ? { upcoming: filters.upcoming } : {}),
    },
    !hasSearchFilters
  );

  const activeQuery = hasSearchFilters ? searchQuery : listQuery;
  const events = activeQuery.data?.events || [];
  const pagination = activeQuery.data?.pagination;

  const updateFilters = (next) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v !== undefined && v !== null && v !== '' && !(k === 'page' && Number(v) === 1)) {
        params.set(k, String(v));
      }
    }
    setSearchParams(params);
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const pageTitle = isSearchPage
    ? t('events:explore.searchTitle')
    : t('events:explore.title');

  return (
    <>
      <Helmet>
        <title>{`${pageTitle} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <GlassySurface accentTop className="mb-6 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-ink-primary">{pageTitle}</h1>
              <p className="mt-1.5 text-sm text-ink-secondary">{t('events:explore.subtitle')}</p>
            </div>
            <KiboLiveTicker
              tone="indigo"
              label={t('events:sections.featuredBadge', { defaultValue: 'Live Discovery' })}
              badge={pagination?.total ? `${pagination.total} Events` : 'ACID'}
            />
          </div>

          <div className="mt-5">
            <HeroCategoryPills
              value={filters.category}
              onChange={(nextCategory) =>
                updateFilters({ ...filters, category: nextCategory, page: 1 })
              }
              items={[
                { value: '', label: t('events:explore.filters.allCategories') },
                ...EVENT_CATEGORIES.map((cat) => ({
                  value: cat,
                  label: t(`events:categories.${cat}`, { defaultValue: cat }),
                })),
              ]}
            />
          </div>
        </GlassySurface>

        <EventFilters
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          layout={layout}
          onLayoutChange={setLayout}
        />

        <div className="mt-8">
          {activeQuery.isLoading ? (
            <EventSkeletonGrid count={6} />
          ) : activeQuery.isError ? (
            <ErrorState onRetry={() => activeQuery.refetch()} />
          ) : events.length === 0 ? (
            <EmptyState
              icon={CalendarSearch}
              variant={hasSearchFilters || isSearchPage ? 'search' : 'events'}
              title={t('events:explore.emptyTitle')}
              description={t('events:explore.emptyDesc')}
              action={
                <Button variant="outline" onClick={resetFilters}>
                  {t('common:actions.clearFilters')}
                </Button>
              }
            />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {layout === 'grid' ? (
                <motion.div
                  key="grid"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {events.map((ev) => (
                    <EventCard key={ev.id} event={ev} layout="grid" />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  {events.map((ev) => (
                    <EventCard key={ev.id} event={ev} layout="list" />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {pagination ? (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(nextPage) => updateFilters({ ...filters, page: nextPage })}
            />
          ) : null}
        </div>
      </div>
    </>
  );
}

export default ExploreEventsPage;
