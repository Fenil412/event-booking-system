import { Calendar, MapPin, Ticket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { SpotlightCardShell } from '@/components/animations/MagicEffects.jsx';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import Button from '@/components/ui/Button.jsx';
import { GlassySurface } from '@/components/ui/LibraryShowcasePrimitives.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

export function BookingCard({ booking, onCancelRequest }) {
  const { t } = useTranslation(['bookings', 'common']);
  const { language } = useLanguage();

  const eventStarted =
    booking.event?.date && new Date(booking.event.date).getTime() <= Date.now();
  const canCancel = booking.status === 'CONFIRMED' && !eventStarted && Boolean(onCancelRequest);

  const eventImage = booking.event?.imageUrl || getCategoryImage(booking.event?.category);

  return (
    <SpotlightCardShell enablePlume={false} className="rounded-2xl">
      <GlassySurface accentTop className="relative z-10 p-5 transition-colors hover:border-brand-indigo/35">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <img
            src={eventImage}
            alt={booking.event?.name || 'Event'}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_EVENT_IMAGE;
            }}
            className="h-14 w-20 shrink-0 rounded-xl border border-surface-border object-cover"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <BookingStatusBadge status={booking.status} />
              <span className="font-mono text-xs text-ink-muted">{booking.id}</span>
            </div>
            <h3 className="mt-2 truncate text-base font-semibold text-ink-primary">
              {booking.event?.name || booking.eventId}
            </h3>
            <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-ink-secondary">
              {booking.event?.date ? (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-brand-indigo" aria-hidden="true" />
                  {formatDateTime(booking.event.date, language)}
                </span>
              ) : null}
              {booking.event?.venue ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
                  {booking.event.venue}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-ink-muted">{t('bookings:fields.totalPrice')}</p>
          <p className="text-lg font-bold text-brand-indigo">
            {formatCurrency(booking.totalPrice, language)}
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-secondary">
            <Ticket className="h-3 w-3" aria-hidden="true" />
            {formatNumber(booking.tickets, language)} {t('bookings:fields.tickets')}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border pt-3">
        <span className="text-xs text-ink-muted">
          {t('bookings:fields.bookedAt')}: {formatDateTime(booking.bookedAt, language)}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/dashboard/bookings/${booking.id}`}>
              {t('common:actions.viewDetails')}
            </Link>
          </Button>
          {canCancel ? (
            <Button variant="destructive" size="sm" onClick={() => onCancelRequest(booking)}>
              {t('bookings:actions.cancelBooking')}
            </Button>
          ) : null}
        </div>
      </div>
      </GlassySurface>
    </SpotlightCardShell>
  );
}

export default BookingCard;
