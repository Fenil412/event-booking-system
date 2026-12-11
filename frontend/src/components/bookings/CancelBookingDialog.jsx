import { useTranslation } from 'react-i18next';
import Button from '@/components/ui/Button.jsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';

export function CancelBookingDialog({
  booking,
  onClose,
  onConfirm,
  loading = false,
}) {
  const { t } = useTranslation(['bookings', 'common']);

  return (
    <Dialog
      open={Boolean(booking)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('bookings:cancelDialog.title')}</DialogTitle>
          <DialogDescription>
            {booking
              ? t('bookings:cancelDialog.description', {
                  id: booking.id,
                  tickets: booking.tickets,
                })
              : ''}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t('common:actions.close')}
          </Button>
          <Button variant="destructive" loading={loading} onClick={onConfirm}>
            {t('bookings:cancelDialog.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default CancelBookingDialog;
