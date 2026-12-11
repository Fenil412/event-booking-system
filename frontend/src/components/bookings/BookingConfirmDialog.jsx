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
import { useLanguage } from '@/hooks/useLanguage.js';
import { formatCurrency } from '@/utils/formatters.js';

export function BookingConfirmDialog({
  open,
  onOpenChange,
  eventName,
  tickets,
  previewTotal,
  loading = false,
  onConfirm,
}) {
  const { t } = useTranslation(['events', 'common']);
  const { language } = useLanguage();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('events:details.confirmTitle')}</DialogTitle>
          <DialogDescription>
            {t('events:details.confirmDesc', { tickets, eventName })}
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
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:actions.cancel')}
          </Button>
          <Button loading={loading} onClick={onConfirm}>
            {t('common:actions.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default BookingConfirmDialog;
