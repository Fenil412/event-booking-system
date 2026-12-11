import { formatDistanceToNow } from 'date-fns';
import { Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Badge from '@/components/ui/Badge.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { formatCurrency, formatDateTime } from '@/utils/formatters.js';

export function UpcomingCountdownCard({ booking }) {
  const { t } = useTranslation('dashboard');
  const { language } = useLanguage();

  return (
    <Link
      to={`/dashboard/bookings/${booking.id}`}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface-border bg-surface-secondary p-4 transition-colors hover:border-brand-indigo/40"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink-primary">
          {booking.event?.name}
        </p>
        <p className="mt-1 text-xs text-ink-secondary">
          {formatDateTime(booking.event?.date, language)} · {booking.event?.venue}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="info">
          <Clock className="h-3 w-3" aria-hidden="true" />
          {t('user.startsIn', {
            time: formatDistanceToNow(new Date(booking.event.date)),
          })}
        </Badge>
        <span className="text-sm font-bold text-ink-primary">
          {formatCurrency(booking.totalPrice, language)}
        </span>
      </div>
    </Link>
  );
}

export default UpcomingCountdownCard;
