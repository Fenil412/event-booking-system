import { useTranslation } from 'react-i18next';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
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
            <div className="flex items-center justify-between">
              <span className="text-ink-secondary">{t('bookings:fields.status')}</span>
              <BookingStatusBadge status={booking.status} />
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-ink-secondary">{t('bookings:fields.bookingId')}</span>
              <span className="break-all font-mono text-xs">{booking.id}</span>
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
