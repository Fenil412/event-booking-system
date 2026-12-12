import { Calendar, MapPin, Sparkles, Ticket, Users } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Card3D,
  SpotlightCardShell,
  WatermelonGlassPill,
} from '@/components/animations/MagicEffects.jsx';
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
  const statusPill = isPast ? (
    <WatermelonGlassPill tone="amber">{t('common:status.past')}</WatermelonGlassPill>
  ) : isSoldOut ? (
    <WatermelonGlassPill tone="rose">{t('common:status.soldOut')}</WatermelonGlassPill>
  ) : isLowSeats ? (
    <WatermelonGlassPill tone="emerald">
      <Sparkles className="h-3 w-3 text-emerald-300" aria-hidden="true" />
      <span>{t('common:status.sellingFast')}</span>
    </WatermelonGlassPill>
  ) : null;

  if (layout === 'list') {
    return (
      <SpotlightCardShell className="rounded-2xl">
        <Card
          variant="interactive"
          data-cursor="card"
          data-cursor-label="View"
          className="hover-cosmic-lift relative z-10 flex flex-col overflow-hidden bg-surface-card/90 backdrop-blur-sm sm:flex-row"
        >
          <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden sm:w-64">
            <img
              src={imgSrc}
              alt={event.name}
              loading={priority ? 'eager' : 'lazy'}
              onError={() => setImgSrc(FALLBACK_EVENT_IMAGE)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
              <WatermelonGlassPill tone="indigo">{categoryLabel}</WatermelonGlassPill>
              {statusPill}
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="indigo">{categoryLabel}</Badge>
                <span className="font-mono text-xs text-ink-muted">{event.eventCode}</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
                {event.name}
              </h3>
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
      </SpotlightCardShell>
    );
  }

  return (
    <Card3D>
      <SpotlightCardShell className="h-full rounded-2xl">
        <Card
          variant="interactive"
          data-cursor="card"
          data-cursor-label="View"
          className="card-3d-layered hover-cosmic-lift relative z-10 flex h-full flex-col overflow-hidden bg-surface-card/90 backdrop-blur-sm"
        >
          {/* Top Iridescent Violet -> Blue -> Emerald Accent Hairline */}
          <div
            aria-hidden="true"
            className="h-[2px] w-full bg-gradient-to-r from-violet-500 via-blue-500 to-emerald-400 opacity-75 transition-opacity duration-500 group-hover:opacity-100"
          />
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
            <img
              src={imgSrc}
              alt={event.name}
              loading={priority ? 'eager' : 'lazy'}
              fetchpriority={priority ? 'high' : undefined}
              onError={() => setImgSrc(FALLBACK_EVENT_IMAGE)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="space-starfield-far pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="card-3d-pop absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
              <WatermelonGlassPill tone="indigo">{categoryLabel}</WatermelonGlassPill>
              {statusPill}
            </div>
            <div className="card-3d-pop absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <WatermelonGlassPill tone="neutral" className="text-xs">
                {formatCurrency(event.ticketPrice, language)}
              </WatermelonGlassPill>
              <WatermelonGlassPill tone={isSoldOut ? 'rose' : 'emerald'} className="text-xs">
                <Users className="h-3 w-3 text-emerald-300" aria-hidden="true" />
                <span>
                  {formatNumber(event.availableSeats, language)} /{' '}
                  {formatNumber(event.totalSeats, language)}
                </span>
              </WatermelonGlassPill>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="line-clamp-1 text-base font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
                  {event.name}
                </h3>
                {event.eventCode ? (
                  <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                    {event.eventCode}
                  </span>
                ) : null}
              </div>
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
                className="relative flex-1 overflow-hidden"
                disabled={isSoldOut || isPast}
                asChild={!isSoldOut && !isPast}
              >
                {isSoldOut || isPast ? (
                  <span>{isSoldOut ? t('common:status.soldOut') : t('common:status.past')}</span>
                ) : (
                  <Link to={`/events/${event.id}`} data-cursor-label="Book">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:animate-shimmer"
                    />
                    <Ticket className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                    <span className="relative z-10">{t('common:actions.bookTickets')}</span>
                  </Link>
                )}
              </Button>
            </div>
          </div>
        </Card>
      </SpotlightCardShell>
    </Card3D>
  );
}

export const EventCard = memo(EventCardBase);
export default EventCard;
