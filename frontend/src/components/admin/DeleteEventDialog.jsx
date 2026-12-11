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

export function DeleteEventDialog({ event, onClose, onConfirm, loading = false }) {
  const { t } = useTranslation(['admin', 'common']);

  return (
    <Dialog
      open={Boolean(event)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('admin:events.deleteTitle')}</DialogTitle>
          <DialogDescription>
            {event ? t('admin:events.deleteDesc', { name: event.name }) : ''}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button
            variant="destructive"
            loading={loading}
            onClick={() => onConfirm(event.id)}
          >
            {t('common:actions.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteEventDialog;
