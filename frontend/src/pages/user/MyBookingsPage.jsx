import { LayoutGrid, List, Search, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import BookingCard from '@/components/bookings/BookingCard.jsx';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import CancelBookingDialog from '@/components/bookings/CancelBookingDialog.jsx';
import { EmptyState, ErrorState, Pagination } from '@/components/common/EmptyState.jsx';
import Button from '@/components/ui/Button.jsx';
import { Input, SelectInput } from '@/components/ui/Input.jsx';
import { TableSkeleton } from '@/components/ui/Skeleton.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrapper,
} from '@/components/ui/Table.jsx';
import { useCancelBooking, useMyBookings } from '@/hooks/useBookings.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

export default function MyBookingsPage() {
  const { t } = useTranslation(['bookings', 'common']);
  const { language } = useLanguage();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [cancelTarget, setCancelTarget] = useState(null);

  const { data, isLoading, isError, refetch } = useMyBookings({
    page,
    limit: 10,
    ...(statusFilter ? { status: statusFilter } : {}),
  });

  const cancelMutation = useCancelBooking();

  const rawBookings = data?.bookings || [];
  const pagination = data?.pagination;
  const bookings = search.trim()
    ? rawBookings.filter((b) => {
        const q = search.trim().toLowerCase();
        return (
          b.id.toLowerCase().includes(q) ||
          b.event?.name?.toLowerCase().includes(q) ||
          b.event?.eventCode?.toLowerCase().includes(q)
        );
      })
    : rawBookings;

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await toast.promise(cancelMutation.mutateAsync(cancelTarget.id), {
        loading: 'Cancelling reservation & restoring seats...',
        success: t('bookings:messages.cancelSuccess'),
        error: (err) => getApiErrorMessage(err, t('common:errors.generic')),
      });
      setCancelTarget(null);
    } catch {
      // error toast already surfaced by toast.promise
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('bookings:title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('bookings:title')}
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">{t('bookings:subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('bookings:filters.searchPlaceholder')}
              className="pl-10"
            />
          </div>

          <SelectInput
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-44"
          >
            <option value="">{t('bookings:filters.all')}</option>
            <option value="CONFIRMED">{t('bookings:filters.CONFIRMED')}</option>
            <option value="CANCELLED">{t('bookings:filters.CANCELLED')}</option>
          </SelectInput>

          <div className="inline-flex rounded-xl border border-surface-border bg-surface-secondary p-1">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`rounded-lg p-1.5 ${viewMode === 'table' ? 'bg-brand-indigo text-white' : 'text-ink-secondary'}`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Card view"
              className={`rounded-lg p-1.5 ${viewMode === 'cards' ? 'bg-brand-indigo text-white' : 'text-ink-secondary'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Ticket}
            variant="bookings"
            title={t('bookings:messages.emptyTitle')}
            description={t('bookings:messages.emptyDesc')}
            action={
              <Button asChild>
                <Link to="/events">{t('common:nav.explore')}</Link>
              </Button>
            }
          />
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {bookings.map((b) => (
              <BookingCard key={b.id} booking={b} onCancelRequest={setCancelTarget} />
            ))}
          </div>
        ) : (
          <TableWrapper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{t('bookings:fields.event')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.tickets')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.unitPrice')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.totalPrice')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.bookedAt')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.status')}</TableHeaderCell>
                  <TableHeaderCell className="text-right"> </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bookings.map((b) => {
                  const eventStarted =
                    b.event?.date && new Date(b.event.date).getTime() <= Date.now();
                  const canCancel = b.status === 'CONFIRMED' && !eventStarted;

                  return (
                    <TableRow key={b.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={b.event?.imageUrl || getCategoryImage(b.event?.category)}
                            alt={b.event?.name || 'Event'}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                            }}
                            className="h-10 w-14 shrink-0 rounded-lg border border-surface-border object-cover"
                          />
                          <div className="min-w-0">
                            <div className="truncate font-medium text-ink-primary">
                              {b.event?.name}
                            </div>
                            <div className="text-xs font-mono text-ink-muted">{b.id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{formatNumber(b.tickets, language)}</TableCell>
                      <TableCell>{formatCurrency(b.unitPrice, language)}</TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(b.totalPrice, language)}
                      </TableCell>
                      <TableCell className="text-xs text-ink-secondary">
                        {formatDateTime(b.bookedAt, language)}
                      </TableCell>
                      <TableCell>
                        <BookingStatusBadge status={b.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link to={`/dashboard/bookings/${b.id}`}>
                              {t('common:actions.viewDetails')}
                            </Link>
                          </Button>
                          {canCancel ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setCancelTarget(b)}
                            >
                              {t('bookings:actions.cancelBooking')}
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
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

      <CancelBookingDialog
        booking={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelMutation.isPending}
      />
    </>
  );
}
