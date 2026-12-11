import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, PlusCircle, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { adminApi } from '@/api/adminApi.js';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import { eventApi } from '@/api/eventApi.js';
import { EmptyState, Pagination } from '@/components/common/EmptyState.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import { Input, Label, Textarea } from '@/components/ui/Input.jsx';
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
import { EVENT_CATEGORIES } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';
import { buildEventFormSchema } from '@/utils/validators.js';

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export default function AdminEventsPage() {
  const { t } = useTranslation(['admin', 'events', 'common']);
  const { language } = useLanguage();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [seatTarget, setSeatTarget] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const eventsQuery = useQuery({
    queryKey: ['admin', 'events', { page, limit: 10 }],
    queryFn: ({ signal }) => adminApi.getDashboardEvents({ page, limit: 10 }, signal),
  });

  const schema = useMemo(
    () => buildEventFormSchema(t, { isEdit: Boolean(editingEvent) }),
    [t, editingEvent]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (editingEvent) {
      reset({
        eventCode: editingEvent.eventCode,
        name: editingEvent.name,
        description: editingEvent.description,
        venue: editingEvent.venue,
        category: editingEvent.category,
        date: toLocalDateTimeInput(editingEvent.date),
        ticketPrice: String(editingEvent.ticketPrice),
        totalSeats: editingEvent.totalSeats,
      });
    } else {
      reset({
        eventCode: '',
        name: '',
        description: '',
        venue: '',
        category: 'Technology',
        date: '',
        ticketPrice: '49.00',
        totalSeats: 100,
      });
    }
  }, [editingEvent, formOpen, reset]);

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
      toast.success(
        editingEvent ? t('admin:events.updateSuccess') : t('admin:events.createSuccess')
      );
      invalidateAll();
      setFormOpen(false);
      setEditingEvent(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t('common:errors.generic'))),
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
    await saveMutation.mutateAsync(payload);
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
          <Skeleton className="h-72 w-full" />
        ) : events.length === 0 ? (
          <EmptyState title={t('events:explore.emptyTitle')} />
        ) : (
          <TableWrapper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{t('events:details.eventCode')}</TableHeaderCell>
                  <TableHeaderCell>{t('events:details.category')}</TableHeaderCell>
                  <TableHeaderCell>{t('events:details.dateTime')}</TableHeaderCell>
                  <TableHeaderCell>{t('events:details.ticketPrice')}</TableHeaderCell>
                  <TableHeaderCell>Seats</TableHeaderCell>
                  <TableHeaderCell>{t('admin:overview.totalRevenue')}</TableHeaderCell>
                  <TableHeaderCell className="text-right"> </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {events.map((ev) => (
                  <TableRow key={ev.id}>
                    <TableCell>
                      <div className="font-semibold text-ink-primary">{ev.name}</div>
                      <div className="font-mono text-xs text-ink-muted">
                        {ev.eventCode} · {ev.venue}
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
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSeatTarget(ev);
                            setSeatsToAdd(10);
                          }}
                          title={t('admin:events.addSeatsTitle')}
                          aria-label={t('admin:events.addSeatsTitle')}
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingEvent(ev);
                            setFormOpen(true);
                          }}
                          title={t('common:actions.edit')}
                          aria-label={t('common:actions.edit')}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeleteTarget(ev)}
                          title={t('common:actions.delete')}
                          aria-label={t('common:actions.delete')}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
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
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? t('admin:events.editTitle') : t('admin:events.createTitle')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>{t('events:details.eventCode')}</Label>
                <Input className="mt-1" {...register('eventCode')} placeholder="EVT-2027-01" />
                {errors.eventCode ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.eventCode.message}</p>
                ) : null}
              </div>
              <div>
                <Label>{t('events:details.category')}</Label>
                <select
                  className="mt-1 flex h-10 w-full rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary"
                  {...register('category')}
                >
                  {EVENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`events:categories.${cat}`, { defaultValue: cat })}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Name</Label>
              <Input className="mt-1" {...register('name')} />
              {errors.name ? (
                <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
              ) : null}
            </div>

            <div>
              <Label>{t('events:details.venue')}</Label>
              <Input className="mt-1" {...register('venue')} />
              {errors.venue ? (
                <p className="mt-1 text-xs text-rose-500">{errors.venue.message}</p>
              ) : null}
            </div>

            <div>
              <Label>{t('events:details.about')}</Label>
              <Textarea className="mt-1" {...register('description')} />
              {errors.description ? (
                <p className="mt-1 text-xs text-rose-500">{errors.description.message}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label>{t('events:details.dateTime')}</Label>
                <Input type="datetime-local" className="mt-1" {...register('date')} />
                {errors.date ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.date.message}</p>
                ) : null}
              </div>
              <div>
                <Label>{t('events:details.ticketPrice')}</Label>
                <Input className="mt-1" {...register('ticketPrice')} />
                {errors.ticketPrice ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.ticketPrice.message}</p>
                ) : null}
              </div>
              <div>
                <Label>Total Seats</Label>
                <Input type="number" min="0" className="mt-1" {...register('totalSeats')} />
                {errors.totalSeats ? (
                  <p className="mt-1 text-xs text-rose-500">{errors.totalSeats.message}</p>
                ) : null}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                {t('common:actions.cancel')}
              </Button>
              <Button type="submit" loading={isSubmitting || saveMutation.isPending}>
                {editingEvent ? t('common:actions.save') : t('common:actions.create')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Seats Dialog */}
      <Dialog open={Boolean(seatTarget)} onOpenChange={() => setSeatTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin:events.addSeatsTitle')}</DialogTitle>
            <DialogDescription>
              {seatTarget
                ? t('admin:events.addSeatsDesc', { name: seatTarget.name })
                : ''}
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label>{t('admin:events.seatsToAdd')}</Label>
            <Input
              type="number"
              min="1"
              max="100000"
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSeatTarget(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              loading={addSeatsMutation.isPending}
              onClick={() =>
                addSeatsMutation.mutate({ id: seatTarget.id, seats: seatsToAdd })
              }
            >
              {t('admin:events.addSeatsBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Event Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin:events.deleteTitle')}</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? t('admin:events.deleteDesc', { name: deleteTarget.name })
                : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              variant="destructive"
              loading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(deleteTarget.id)}
            >
              {t('common:actions.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
