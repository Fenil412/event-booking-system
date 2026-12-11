import { useEffect, useState } from 'react';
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
import { Input, Label } from '@/components/ui/Input.jsx';

export function AddSeatsDialog({ event, onClose, onConfirm, loading = false }) {
  const { t } = useTranslation(['admin', 'common']);
  const [seats, setSeats] = useState(10);

  useEffect(() => {
    if (event) setSeats(10);
  }, [event]);

  return (
    <Dialog
      open={Boolean(event)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('admin:events.addSeatsTitle')}</DialogTitle>
          <DialogDescription>
            {event ? t('admin:events.addSeatsDesc', { name: event.name }) : ''}
          </DialogDescription>
        </DialogHeader>
        <div>
          <Label htmlFor="add-seats-input">{t('admin:events.seatsToAdd')}</Label>
          <Input
            id="add-seats-input"
            type="number"
            min="1"
            max="100000"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            className="mt-1.5"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button
            loading={loading}
            onClick={() => onConfirm({ id: event.id, seats })}
          >
            {t('admin:events.addSeatsBtn')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AddSeatsDialog;
