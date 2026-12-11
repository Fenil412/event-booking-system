import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, PlusCircle, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { adminApi } from '@/api/adminApi.js';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { eventApi } from '@/api/eventApi.js';
import AddSeatsDialog from '@/components/admin/AddSeatsDialog.jsx';
import DeleteEventDialog from '@/components/admin/DeleteEventDialog.jsx';
import { EmptyState, ErrorState, Pagination } from '@/components/common/EmptyState.jsx';
import EventForm from '@/components/forms/EventForm.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import { Input } from '@/components/ui/Input.jsx';
import { TableSkeleton } from '@/components/ui/Skeleton.jsx';
import {
  SortableHeaderCell,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrapper,
} from '@/components/ui/Table.jsx';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/Tooltip.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

export default function AdminEventsPage() {
  const { t } = useTranslation(['admin', 'events', 'common']);
  const { language } = useLanguage();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('asc');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [seatTarget, setSeatTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const eventsQuery = useQuery({
    queryKey: ['admin', 'events', { page, limit: 10, sortBy, sortOrder }],
    queryFn: ({ signal }) =>
      adminApi.getDashboardEvents({ page, limit: 10, sortBy, sortOrder }, signal),
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] });
    queryClient.invalidateQueries({ queryKey: ['events'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editingEvent
        ? eventApi.update(editingEvent.id, payload)
        : eventApi.create(payload),
    onSuccess: () => {
      invalidateAll();
      setFormOpen(false);
      setEditingEvent(null);
    },
  });

  const addSeatsMutation = useMutation({
    mutationFn: ({ id, seats }) => eventApi.addSeats(id, Number(seats)),
    onSuccess: () => {
      toast.success(t('admin:events.seatsSuccess'));
      invalidateAll();
      setSeatTarget(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t('common:errors.generic'))),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => eventApi.remove(id),
    onSuccess: () => {
      toast.success(t('admin:events.deleteSuccess'));
      invalidateAll();
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t('common:errors.generic'))),
  });

  const onSubmitForm = async (values) => {
    const payload = {
      ...values,
      date: new Date(values.date).toISOString(),
      totalSeats: Number(values.totalSeats),
    };
    await toast.promise(saveMutation.mutateAsync(payload), {
      loading: values.imageFile
        ? 'Uploading cover image & saving event...'
        : 'Saving event...',
      success: editingEvent ? t('admin:events.updateSuccess') : t('admin:events.createSuccess'),
      error: (err) => getApiErrorMessage(err, t('common:errors.generic')),
    });
  };

  const rawEvents = eventsQuery.data?.events || [];
  const pagination = eventsQuery.data?.pagination;
  const events = search.trim()
    ? rawEvents.filter((ev) => {
        const q = search.trim().toLowerCase();
        return (
          ev.name.toLowerCase().includes(q) ||
          ev.eventCode.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q)
        );
      })
    : rawEvents;

  return (
    <>
      <Helmet>
        <title>{`${t('admin:events.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('admin:events.title')}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{t('admin:events.subtitle')}</p>
          </div>
          <Button
            onClick={() => {
              setEditingEvent(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>{t('admin:events.createBtn')}</span>
          </Button>
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('events:explore.filters.search')}
            className="pl-10"
          />
        </div>

        {eventsQuery.isLoading ? (
          <TableSkeleton rows={6} />
        ) : eventsQuery.isError ? (
          <ErrorState onRetry={() => eventsQuery.refetch()} />
        ) : events.length === 0 ? (
          <EmptyState variant="events" title={t('events:explore.emptyTitle')} />
        ) : (
          <TableWrapper>
            <Table>
              <TableHead>
                <TableRow>
                  <SortableHeaderCell
                    active={sortBy === 'name'}
                    direction={sortOrder}
                    onSort={() => toggleSort('name')}
                  >
                    {t('events:details.eventCode')}
                  </SortableHeaderCell>
                  <TableHeaderCell>{t('events:details.category')}</TableHeaderCell>
                  <SortableHeaderCell
                    active={sortBy === 'date'}
                    direction={sortOrder}
                    onSort={() => toggleSort('date')}
                  >
                    {t('events:details.dateTime')}
                  </SortableHeaderCell>
                  <TableHeaderCell>{t('events:details.ticketPrice')}</TableHeaderCell>
                  <SortableHeaderCell
                    active={sortBy === 'availableSeats'}
                    direction={sortOrder}
                    onSort={() => toggleSort('availableSeats')}
                  >
                    Seats
                  </SortableHeaderCell>
                  <TableHeaderCell>{t('admin:overview.totalRevenue')}</TableHeaderCell>
                  <TableHeaderCell className="text-right"> </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {events.map((ev) => (
                  <TableRow key={ev.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={ev.imageUrl || getCategoryImage(ev.category)}
                          alt={ev.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                          }}
                          className="h-10 w-14 shrink-0 rounded-lg border border-surface-border object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-ink-primary">{ev.name}</div>
                          <div className="font-mono text-xs text-ink-muted">
                            {ev.eventCode} · {ev.venue}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="indigo">
                        {t(`events:categories.${ev.category}`, { defaultValue: ev.category })}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-ink-secondary">
                      {formatDateTime(ev.date, language)}
                    </TableCell>
                    <TableCell>{formatCurrency(ev.ticketPrice, language)}</TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {formatNumber(ev.availableSeats, language)}
                      </span>{' '}
                      / {formatNumber(ev.totalSeats, language)}
                    </TableCell>
                    <TableCell className="font-semibold text-emerald-500">
                      {formatCurrency(ev.revenue ?? '0', language)}
                    </TableCell>
                    <TableCell className="text-right">
                      <TooltipProvider delayDuration={200}>
                        <div className="flex justify-end gap-1.5">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSeatTarget(ev)}
                                aria-label={t('admin:events.addSeatsTitle')}
                              >
                                <PlusCircle className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('admin:events.addSeatsTitle')}</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingEvent(ev);
                                  setFormOpen(true);
                                }}
                                aria-label={t('common:actions.edit')}
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('common:actions.edit')}</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setDeleteTarget(ev)}
                                aria-label={t('common:actions.delete')}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('common:actions.delete')}</TooltipContent>
                          </Tooltip>
                        </div>
                      </TooltipProvider>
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

      {/* Create / Edit Event Dialog */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingEvent(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? t('admin:events.editTitle') : t('admin:events.createTitle')}
            </DialogTitle>
          </DialogHeader>
          <EventForm
            initialEvent={editingEvent}
            onSubmit={onSubmitForm}
            onCancel={() => setFormOpen(false)}
            isSubmitting={saveMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <AddSeatsDialog
        event={seatTarget}
        onClose={() => setSeatTarget(null)}
        onConfirm={(payload) => addSeatsMutation.mutate(payload)}
        loading={addSeatsMutation.isPending}
      />

      <DeleteEventDialog
        event={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={(id) => deleteMutation.mutate(id)}
        loading={deleteMutation.isPending}
      />
    </>
  );
}
