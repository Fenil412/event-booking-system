import {
  ArrowLeft,
  Calendar,
  Hash,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { useBookTickets } from '@/hooks/useBookings.js';
import { useEventDetails } from '@/hooks/useEvents.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import {
  calculatePreviewTotal,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from '@/utils/formatters.js';

export default function EventDetailsPage() {
  const { id } = useParams();
  const { t } = useTranslation(['events', 'common']);
  const { language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { data, isLoading, isError } = useEventDetails(id);
  const bookMutation = useBookTickets();

  const [tickets, setTickets] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [imgFallback, setImgFallback] = useState(false);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-40" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="aspect-[16/9] w-full lg:col-span-7" />
          <Skeleton className="h-96 w-full lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (isError || !data?.event) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Card className="p-10">
          <h1 className="text-xl font-bold text-ink-primary">{t('common:errors.notFoundTitle')}</h1>
          <p className="mt-2 text-sm text-ink-secondary">{t('common:errors.notFoundDesc')}</p>
          <Button className="mt-6" asChild>
            <Link to="/events">{t('common:actions.back')}</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const event = data.event;
  const isSoldOut = event.availableSeats <= 0;
  const isPast = new Date(event.date).getTime() <= Date.now();
  const maxBookable = Math.max(1, event.availableSeats);
  const previewTotal = calculatePreviewTotal(event.ticketPrice, tickets);
  const seatPercent =
    event.totalSeats > 0
      ? Math.round(((event.totalSeats - event.availableSeats) / event.totalSeats) * 100)
      : 100;

  const coverUrl = imgFallback ? FALLBACK_EVENT_IMAGE : getCategoryImage(event.category);

  const handleBookConfirm = async () => {
    try {
      const result = await bookMutation.mutateAsync({ eventId: event.id, tickets });
      toast.success(t('events:details.bookingSuccess'));
      setConfirmOpen(false);
      navigate(`/dashboard/bookings/${result.booking.id}`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, t('common:errors.generic')));
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${event.name} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/events"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('common:actions.back')}</span>
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left column: Event details */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-surface-border bg-surface-card">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <img
                  src={coverUrl}
                  alt={event.name}
                  onError={() => setImgFallback(true)}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="indigo">
                    {t(`events:categories.${event.category}`, {
                      defaultValue: event.category,
                    })}
                  </Badge>
                  <Badge variant="default" className="font-mono">
                    <Hash className="h-3 w-3" />
                    {event.eventCode}
                  </Badge>
                  {isPast ? <Badge variant="warning">{t('common:status.past')}</Badge> : null}
                  {isSoldOut ? <Badge variant="error">{t('common:status.soldOut')}</Badge> : null}
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
                  {event.name}
                </h1>

                <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-surface-border bg-surface-secondary p-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-5 w-5 text-brand-indigo" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-ink-muted">{t('events:details.dateTime')}</p>
                      <p className="text-sm font-medium text-ink-primary">
                        {formatDateTime(event.date, language)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 text-brand-cyan" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-ink-muted">{t('events:details.venue')}</p>
                      <p className="text-sm font-medium text-ink-primary">{event.venue}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <h2 className="text-base font-semibold text-ink-primary">
                    {t('events:details.about')}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                    {event.description}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Booking panel */}
          <div className="lg:col-span-5">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>{t('events:details.bookingPanelTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-baseline justify-between border-b border-surface-border pb-4">
                  <span className="text-sm text-ink-secondary">
                    {t('events:details.ticketPrice')}
                  </span>
                  <span className="text-2xl font-bold text-ink-primary">
                    {formatCurrency(event.ticketPrice, language)}
                  </span>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
                      <Users className="h-3.5 w-3.5 text-brand-indigo" />
                      {t('events:details.seatsLeft', {
                        available: formatNumber(event.availableSeats, language),
                        total: formatNumber(event.totalSeats, language),
                      })}
                    </span>
                    <span className="font-mono text-ink-muted">{seatPercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-indigo to-brand-cyan transition-all"
                      style={{ width: `${Math.min(100, seatPercent)}%` }}
                    />
                  </div>
                </div>

                {isPast ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs font-medium text-amber-600 dark:text-amber-300">
                    {t('events:details.pastMessage')}
                  </div>
                ) : isSoldOut ? (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                    {t('events:details.soldOutMessage')}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between rounded-xl border border-surface-border bg-surface-secondary px-4 py-3">
                      <span className="text-sm font-medium text-ink-primary">
                        {t('events:details.quantity')}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setTickets((q) => Math.max(1, q - 1))}
                          disabled={tickets <= 1}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border bg-surface-card text-ink-primary disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-[2ch] text-center text-base font-bold">
                          {formatNumber(tickets, language)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTickets((q) => Math.min(maxBookable, q + 1))}
                          disabled={tickets >= maxBookable}
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border bg-surface-card text-ink-primary disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl bg-surface-muted/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-ink-secondary">
                          {t('events:details.totalPreview')}
                        </span>
                        <span className="text-xl font-bold text-brand-indigo">
                          {formatCurrency(previewTotal, language)}
                        </span>
                      </div>
                      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{t('events:details.backendPriceNote')}</span>
                      </p>
                    </div>
                  </>
                )}

                {isAuthenticated ? (
                  <Button
                    size="lg"
                    className="w-full"
                    disabled={isSoldOut || isPast}
                    onClick={() => setConfirmOpen(true)}
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    <span>{t('events:details.bookNow')}</span>
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => navigate('/login', { state: { from: location } })}
                  >
                    <span>{t('events:details.loginToBook')}</span>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('events:details.confirmTitle')}</DialogTitle>
            <DialogDescription>
              {t('events:details.confirmDesc', { tickets, eventName: event.name })}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-surface-border bg-surface-secondary p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-secondary">{t('events:details.quantity')}</span>
              <span className="font-semibold">{tickets}</span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-ink-secondary">{t('events:details.totalPreview')}</span>
              <span className="font-bold text-brand-indigo">
                {formatCurrency(previewTotal, language)}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button loading={bookMutation.isPending} onClick={handleBookConfirm}>
              {t('common:actions.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
