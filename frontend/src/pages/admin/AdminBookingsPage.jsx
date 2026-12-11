import { useQuery } from '@tanstack/react-query';
import { Ticket } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { bookingApi } from '@/api/bookingApi.js';
import BookingDetailsModal from '@/components/admin/BookingDetailsModal.jsx';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import { EmptyState, ErrorState, Pagination } from '@/components/common/EmptyState.jsx';
import Button from '@/components/ui/Button.jsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select.jsx';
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
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

export default function AdminBookingsPage() {
  const { t } = useTranslation(['admin', 'bookings', 'common']);
  const { language } = useLanguage();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);

  const query = useQuery({
    queryKey: ['admin', 'bookings', { page, status }],
    queryFn: ({ signal }) =>
      bookingApi.getAllAdmin({ page, limit: 15, ...(status ? { status } : {}) }, signal),
  });

  const bookings = query.data?.bookings || [];
  const pagination = query.data?.pagination;

  return (
    <>
      <Helmet>
        <title>{`${t('admin:bookings.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('admin:bookings.title')}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{t('admin:bookings.subtitle')}</p>
          </div>

          <Select
            value={status || 'ALL'}
            onValueChange={(val) => {
              setStatus(val === 'ALL' ? '' : val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-48" aria-label={t('admin:bookings.filterStatus')}>
              <SelectValue placeholder={t('admin:bookings.allStatuses')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t('admin:bookings.allStatuses')}</SelectItem>
              <SelectItem value="CONFIRMED">{t('common:status.confirmed')}</SelectItem>
              <SelectItem value="CANCELLED">{t('common:status.cancelled')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {query.isLoading ? (
          <TableSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : bookings.length === 0 ? (
          <EmptyState icon={Ticket} variant="bookings" title={t('bookings:messages.emptyTitle')} />
        ) : (
          <TableWrapper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{t('admin:bookings.customer')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.event')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.tickets')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.totalPrice')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.bookedAt')}</TableHeaderCell>
                  <TableHeaderCell>{t('bookings:fields.status')}</TableHeaderCell>
                  <TableHeaderCell className="text-right"> </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell>
                      <div className="font-medium text-ink-primary">{b.user?.name}</div>
                      <div className="text-xs text-ink-muted">{b.user?.email}</div>
                    </TableCell>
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
                          <div className="font-mono text-xs text-ink-muted">
                            {b.event?.eventCode}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{formatNumber(b.tickets, language)}</TableCell>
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
                      <Button variant="outline" size="sm" onClick={() => setSelected(b)}>
                        {t('common:actions.viewDetails')}
                      </Button>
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

      <BookingDetailsModal booking={selected} onClose={() => setSelected(null)} />
    </>
  );
}
