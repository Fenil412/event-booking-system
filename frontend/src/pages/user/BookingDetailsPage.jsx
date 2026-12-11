import { ArrowLeft, Calendar, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import CancelBookingDialog from '@/components/bookings/CancelBookingDialog.jsx';
import DigitalTicketPass from '@/components/bookings/DigitalTicketPass.jsx';
import CopyButton from '@/components/common/CopyButton.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
import { useBookingDetails, useCancelBooking } from '@/hooks/useBookings.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

export default function BookingDetailsPage() {
  const { id } = useParams();
  const { t } = useTranslation(['bookings', 'common']);
  const { language } = useLanguage();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data, isLoading, isError } = useBookingDetails(id);
  const cancelMutation = useCancelBooking();

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  if (isError || !data?.booking) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-ink-secondary">{t('common:errors.notFoundTitle')}</p>
        <Button className="mt-4" asChild>
          <Link to="/dashboard/bookings">{t('bookings:actions.backToBookings')}</Link>
        </Button>
      </Card>
    );
  }

  const booking = data.booking;
  const eventStarted =
    booking.event?.date && new Date(booking.event.date).getTime() <= Date.now();
  const canCancel = booking.status === 'CONFIRMED' && !eventStarted;

  const handleCancel = async () => {
    try {
      await toast.promise(cancelMutation.mutateAsync(booking.id), {
        loading: 'Cancelling reservation & restoring seats...',
        success: t('bookings:messages.cancelSuccess'),
        error: (err) => getApiErrorMessage(err, t('common:errors.generic')),
      });
      setConfirmOpen(false);
    } catch {
      // error toast handled by toast.promise
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('bookings:detailsTitle')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-6">
        <Link
          to="/dashboard/bookings"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('bookings:actions.backToBookings')}</span>
        </Link>

        <DigitalTicketPass booking={booking} />

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b border-surface-border">
            <div>
              <CardTitle className="text-xl">{t('bookings:detailsTitle')}</CardTitle>
              <div className="mt-1 flex items-center gap-2">
                <p className="font-mono text-xs text-ink-muted">{booking.id}</p>
                <CopyButton value={booking.id} label="Copy booking ID" />
              </div>
            </div>
            <BookingStatusBadge status={booking.status} />
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-6 pt-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-surface-border bg-surface-secondary">
                <img
                  src={booking.event?.imageUrl || getCategoryImage(booking.event?.category)}
                  alt={booking.event?.name || 'Event'}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                  }}
                  className="h-44 w-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs text-ink-muted">{t('bookings:fields.event')}</p>
                <p className="mt-1 text-lg font-semibold text-ink-primary">
                  {booking.event?.name}
                </p>
                <p className="font-mono text-xs text-ink-muted">{booking.event?.eventCode}</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-ink-secondary">
                <Calendar className="h-4 w-4 text-brand-indigo" />
                <span>{formatDateTime(booking.event?.date, language)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-ink-secondary">
                <MapPin className="h-4 w-4 text-brand-cyan" />
                <span>{booking.event?.venue}</span>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-surface-border bg-surface-secondary p-5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('bookings:fields.tickets')}</span>
                <span className="font-semibold">{formatNumber(booking.tickets, language)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('bookings:fields.unitPrice')}</span>
                <span>{formatCurrency(booking.unitPrice, language)}</span>
              </div>
              <div className="flex justify-between border-t border-surface-border pt-3 text-base font-bold">
                <span>{t('bookings:fields.totalPrice')}</span>
                <span className="text-brand-indigo">
                  {formatCurrency(booking.totalPrice, language)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-ink-muted">
                <span>{t('bookings:fields.bookedAt')}</span>
                <span>{formatDateTime(booking.bookedAt, language)}</span>
              </div>
              {booking.cancelledAt ? (
                <div className="flex justify-between text-xs text-rose-500">
                  <span>{t('bookings:fields.cancelledAt')}</span>
                  <span>{formatDateTime(booking.cancelledAt, language)}</span>
                </div>
              ) : null}
            </div>
          </CardContent>

          <div className="flex flex-wrap justify-between gap-3 border-t border-surface-border p-6">
            <Button variant="outline" asChild>
              <Link to={`/events/${booking.eventId}`}>
                <Ticket className="h-4 w-4" />
                <span>{t('bookings:actions.viewEvent')}</span>
              </Link>
            </Button>

            {canCancel ? (
              <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                {t('bookings:actions.cancelBooking')}
              </Button>
            ) : null}
          </div>
        </Card>
      </div>

      <CancelBookingDialog
        booking={confirmOpen ? booking : null}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleCancel}
        loading={cancelMutation.isPending}
      />
    </>
  );
}
