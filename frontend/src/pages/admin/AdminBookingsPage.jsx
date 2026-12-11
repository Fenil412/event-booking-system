import { useQuery } from '@tanstack/react-query';
import { Ticket } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { bookingApi } from '@/api/bookingApi.js';
import { EmptyState, Pagination } from '@/components/common/EmptyState.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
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

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label={t('admin:bookings.filterStatus')}
            className="h-10 rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary"
          >
            <option value="">{t('admin:bookings.allStatuses')}</option>
            <option value="CONFIRMED">{t('common:status.confirmed')}</option>
            <option value="CANCELLED">{t('common:status.cancelled')}</option>
          </select>
        </div>

        {query.isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : bookings.length === 0 ? (
          <EmptyState icon={Ticket} title={t('bookings:messages.emptyTitle')} />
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
                      <div className="font-medium">{b.event?.name}</div>
                      <div className="font-mono text-xs text-ink-muted">{b.event?.eventCode}</div>
                    </TableCell>
                    <TableCell>{formatNumber(b.tickets, language)}</TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(b.totalPrice, language)}
                    </TableCell>
                    <TableCell className="text-xs text-ink-secondary">
                      {formatDateTime(b.bookedAt, language)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={b.status === 'CONFIRMED' ? 'success' : 'error'}>
                        {t(`common:status.${b.status.toLowerCase()}`)}
                      </Badge>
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

      <Dialog open={Boolean(selected)} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('bookings:detailsTitle')}</DialogTitle>
          </DialogHeader>
          {selected ? (
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('bookings:fields.bookingId')}</span>
                <span className="font-mono text-xs">{selected.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('admin:bookings.customer')}</span>
                <span>{selected.user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('bookings:fields.event')}</span>
                <span>{selected.event?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('bookings:fields.tickets')}</span>
                <span>{selected.tickets}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('bookings:fields.totalPrice')}</span>
                <span className="font-bold text-brand-indigo">
                  {formatCurrency(selected.totalPrice, language)}
                </span>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
