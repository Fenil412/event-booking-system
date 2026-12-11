import { Calendar, MapPin, Ticket, Users } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Card3D } from '@/components/animations/MagicEffects.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

function EventCardBase({ event, layout = 'grid', priority = false }) {
  const { t } = useTranslation(['events', 'common']);
  const { language } = useLanguage();
  const preferredImage = event.imageUrl || getCategoryImage(event.category);
  const [imgSrc, setImgSrc] = useState(preferredImage);

  useEffect(() => {
    setImgSrc(event.imageUrl || getCategoryImage(event.category));
  }, [event.imageUrl, event.category]);

  const isSoldOut = event.availableSeats <= 0;
  const isPast = new Date(event.date).getTime() <= Date.now();
  const isLowSeats = !isSoldOut && !isPast && event.availableSeats <= 15;
  const categoryLabel = t(`events:categories.${event.category}`, {
    defaultValue: event.category,
  });

  if (layout === 'list') {
    return (
      <Card
        variant="interactive"
        data-cursor="card"
        data-cursor-label="View"
        className="flex flex-col overflow-hidden sm:flex-row"
      >
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden sm:w-64">
          <img
            src={imgSrc}
            alt={event.name}
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setImgSrc(FALLBACK_EVENT_IMAGE)}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="indigo">{categoryLabel}</Badge>
              <span className="text-xs font-mono text-ink-muted">{event.eventCode}</span>
            </div>
            <h3 className="mt-2 text-lg font-semibold text-ink-primary">{event.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-ink-secondary">{event.description}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-brand-indigo" />
                {formatDateTime(event.date, language)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brand-cyan" />
                {event.venue}
              </span>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-surface-border pt-3">
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-ink-primary">
                {formatCurrency(event.ticketPrice, language)}
              </span>
              <Badge variant={isSoldOut ? 'error' : 'success'}>
                {isSoldOut
                  ? t('common:status.soldOut')
                  : t('events:details.seatsLeft', {
                      available: formatNumber(event.availableSeats, language),
                      total: formatNumber(event.totalSeats, language),
                    })}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to={`/events/${event.id}`}>{t('common:actions.viewDetails')}</Link>
              </Button>
              <Button size="sm" disabled={isSoldOut || isPast} asChild={!isSoldOut && !isPast}>
                {isSoldOut || isPast ? (
                  <span>{isSoldOut ? t('common:status.soldOut') : t('common:status.past')}</span>
                ) : (
                  <Link to={`/events/${event.id}`}>{t('common:actions.bookTickets')}</Link>
                )}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card3D>
      <Card
        variant="interactive"
        data-cursor="card"
        data-cursor-label="View"
        className="group flex h-full flex-col overflow-hidden"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
          <img
            src={imgSrc}
            alt={event.name}
            loading={priority ? 'eager' : 'lazy'}
            fetchpriority={priority ? 'high' : undefined}
            onError={() => setImgSrc(FALLBACK_EVENT_IMAGE)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            <Badge variant="indigo" className="bg-black/60 text-white backdrop-blur-md">
              {categoryLabel}
            </Badge>
            {isPast ? (
              <Badge variant="warning" className="bg-black/60 text-amber-200 backdrop-blur-md">
                {t('common:status.past')}
              </Badge>
            ) : isSoldOut ? (
              <Badge variant="error" className="bg-black/60 text-rose-200 backdrop-blur-md">
                {t('common:status.soldOut')}
              </Badge>
            ) : isLowSeats ? (
              <Badge variant="warning" className="bg-black/60 text-amber-200 backdrop-blur-md">
                {t('common:status.sellingFast')}
              </Badge>
            ) : null}
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
            <span className="rounded-lg bg-black/55 px-2.5 py-1 font-semibold backdrop-blur-md">
              {formatCurrency(event.ticketPrice, language)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-black/55 px-2.5 py-1 backdrop-blur-md">
              <Users className="h-3 w-3 text-brand-cyan" />
              {formatNumber(event.availableSeats, language)} / {formatNumber(event.totalSeats, language)}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="line-clamp-1 text-base font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
              {event.name}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-xs text-ink-secondary">{event.description}</p>

            <div className="mt-4 space-y-1.5 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-indigo" aria-hidden="true" />
                <span className="truncate">{formatDateTime(event.date, language)}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-cyan" aria-hidden="true" />
                <span className="truncate">{event.venue}</span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-surface-border pt-4">
            <Button variant="outline" size="sm" className="flex-1" asChild>
              <Link to={`/events/${event.id}`}>{t('common:actions.viewDetails')}</Link>
            </Button>
            <Button
              size="sm"
              className="flex-1"
              disabled={isSoldOut || isPast}
              asChild={!isSoldOut && !isPast}
            >
              {isSoldOut || isPast ? (
                <span>{isSoldOut ? t('common:status.soldOut') : t('common:status.past')}</span>
              ) : (
                <Link to={`/events/${event.id}`} data-cursor-label="Book">
                  <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('common:actions.bookTickets')}</span>
                </Link>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </Card3D>
  );
}

export const EventCard = memo(EventCardBase);
export default EventCard;
