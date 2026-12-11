import { useTranslation } from 'react-i18next';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import CopyButton from '@/components/common/CopyButton.jsx';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

export function BookingDetailsModal({ booking, onClose }) {
  const { t } = useTranslation(['bookings', 'admin', 'common']);
  const { language } = useLanguage();

  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('bookings:detailsTitle')}</DialogTitle>
        </DialogHeader>
        {booking ? (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-surface-secondary p-3">
              <img
                src={booking.event?.imageUrl || getCategoryImage(booking.event?.category)}
                alt={booking.event?.name || 'Event'}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_EVENT_IMAGE;
                }}
                className="h-14 w-20 shrink-0 rounded-lg border border-surface-border object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink-primary">{booking.event?.name}</p>
                <p className="font-mono text-xs text-ink-muted">{booking.event?.eventCode}</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-secondary">{t('bookings:fields.status')}</span>
              <BookingStatusBadge status={booking.status} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-ink-secondary">{t('bookings:fields.bookingId')}</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="break-all font-mono text-xs">{booking.id}</span>
                <CopyButton value={booking.id} label="Copy booking ID" />
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-ink-secondary">{t('admin:bookings.customer')}</span>
              <span className="text-right">
                {booking.user?.name} ({booking.user?.email})
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-ink-secondary">{t('bookings:fields.event')}</span>
              <span className="text-right font-medium">{booking.event?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">{t('bookings:fields.tickets')}</span>
              <span>{formatNumber(booking.tickets, language)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">{t('bookings:fields.unitPrice')}</span>
              <span>{formatCurrency(booking.unitPrice, language)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">{t('bookings:fields.totalPrice')}</span>
              <span className="font-bold text-brand-indigo">
                {formatCurrency(booking.totalPrice, language)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">{t('bookings:fields.bookedAt')}</span>
              <span className="text-xs text-ink-secondary">
                {formatDateTime(booking.bookedAt, language)}
              </span>
            </div>
            {booking.cancelledAt ? (
              <div className="flex justify-between">
                <span className="text-ink-secondary">{t('bookings:fields.cancelledAt')}</span>
                <span className="text-xs text-rose-500">
                  {formatDateTime(booking.cancelledAt, language)}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export default BookingDetailsModal;
