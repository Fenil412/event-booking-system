import { CheckCircle2, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Badge from '@/components/ui/Badge.jsx';

export function BookingStatusBadge({ status }) {
  const { t } = useTranslation('common');
  const isConfirmed = status === 'CONFIRMED';

  return (
    <Badge variant={isConfirmed ? 'success' : 'error'}>
      {isConfirmed ? (
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      ) : (
        <XCircle className="h-3 w-3" aria-hidden="true" />
      )}
      <span>{t(`status.${String(status || '').toLowerCase()}`)}</span>
    </Badge>
  );
}

export default BookingStatusBadge;
