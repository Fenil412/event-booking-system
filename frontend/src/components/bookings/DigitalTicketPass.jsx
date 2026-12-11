import { Calendar, MapPin, ShieldCheck, Sparkles, Ticket, XCircle } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import BookingStatusBadge from '@/components/bookings/BookingStatusBadge.jsx';
import CopyButton from '@/components/common/CopyButton.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { FALLBACK_EVENT_IMAGE, getCategoryImage } from '@/utils/constants.js';
import { cn } from '@/utils/cn.js';
import { formatCurrency, formatDateTime, formatNumber } from '@/utils/formatters.js';

function buildBarcodeBars(seed = '') {
  const str = String(seed || 'VELORA-PASS');
  const bars = [];
  for (let i = 0; i < 28; i += 1) {
    const code = str.charCodeAt(i % str.length);
    const width = (code + i) % 3 === 0 ? 3 : (code + i) % 2 === 0 ? 2 : 1;
    bars.push(width);
  }
  return bars;
}

/**
 * Tactile 3D holographic digital ticket pass with pointer-reactive tilt & metallic sheen.
 */
export function DigitalTicketPass({ booking, compact = false, className }) {
  const { language } = useLanguage();
  const reducedMotion = useReducedMotion();
  const passRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50, hovered: false });

  const bars = useMemo(() => buildBarcodeBars(booking?.id), [booking?.id]);

  if (!booking) return null;

  const isConfirmed = booking.status === 'CONFIRMED';

  const handlePointerMove = (e) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const el = passRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: Number(((0.5 - py) * 10).toFixed(2)),
      ry: Number(((px - 0.5) * 12).toFixed(2)),
      sx: Number((px * 100).toFixed(1)),
      sy: Number((py * 100).toFixed(1)),
      hovered: true,
    });
  };

  const resetPointer = () => {
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 50, hovered: false });
  };

  return (
    <div
      ref={passRef}
      data-testid="digital-ticket-pass"
      data-cursor="card"
      data-cursor-label="Pass"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className={cn('relative select-none', className)}
      style={{ perspective: '1200px' }}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-3xl border shadow-2xl transition-transform duration-300 ease-out',
          isConfirmed
            ? 'border-brand-indigo/35 bg-gradient-to-br from-surface-card via-surface-elevated to-brand-indigo/10'
            : 'border-rose-500/30 bg-gradient-to-br from-surface-card via-surface-secondary to-rose-500/5'
        )}
        style={{
          transform: reducedMotion
            ? undefined
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Interactive Holographic Sheen Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.hovered ? (isConfirmed ? 0.9 : 0.45) : 0.25,
            background: isConfirmed
              ? `radial-gradient(circle at ${tilt.sx}% ${tilt.sy}%, rgba(34, 211, 238, 0.26), rgba(99, 102, 241, 0.16) 35%, rgba(124, 58, 237, 0.08) 58%, transparent 78%)`
              : `radial-gradient(circle at ${tilt.sx}% ${tilt.sy}%, rgba(244, 63, 94, 0.16), transparent 65%)`,
          }}
        />

        {/* Top Banner */}
        <div className={cn('relative z-10 flex items-center gap-3.5 border-b border-surface-border', compact ? 'p-4' : 'p-5')}>
          <img
            src={booking.event?.imageUrl || getCategoryImage(booking.event?.category)}
            alt={booking.event?.name || 'Event pass'}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_EVENT_IMAGE;
            }}
            className={cn(
              'shrink-0 rounded-xl border border-surface-border object-cover shadow-sm',
              compact ? 'h-14 w-20' : 'h-16 w-24'
            )}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-brand-indigo">
                {isConfirmed ? (
                  <Sparkles className="h-3 w-3 text-brand-cyan" aria-hidden="true" />
                ) : (
                  <XCircle className="h-3 w-3 text-rose-500" aria-hidden="true" />
                )}
                <span>Velora Digital Pass</span>
              </span>
              <BookingStatusBadge status={booking.status} />
            </div>
            <h3 className="mt-1 truncate text-base font-bold text-ink-primary">
              {booking.event?.name || booking.eventId}
            </h3>
            <p className="font-mono text-xs text-ink-muted">{booking.event?.eventCode || 'PASS'}</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className={cn('relative z-10 grid grid-cols-2 gap-3 text-xs', compact ? 'p-4' : 'p-5')}>
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Date &amp; Time
            </span>
            <p className="flex items-center gap-1.5 font-medium text-ink-primary">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-brand-indigo" aria-hidden="true" />
              <span className="truncate">{formatDateTime(booking.event?.date, language)}</span>
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Venue
            </span>
            <p className="flex items-center gap-1.5 font-medium text-ink-primary">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-cyan" aria-hidden="true" />
              <span className="truncate">{booking.event?.venue || '—'}</span>
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Admit
            </span>
            <p className="flex items-center gap-1.5 font-bold text-ink-primary">
              <Ticket className="h-3.5 w-3.5 shrink-0 text-brand-violet" aria-hidden="true" />
              <span>{formatNumber(booking.tickets, language)} Ticket(s)</span>
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Total Paid
            </span>
            <p className="font-bold text-brand-indigo">
              {formatCurrency(booking.totalPrice, language)}
            </p>
          </div>
        </div>

        {/* Perforated Ticket Cutout */}
        <div className="relative z-10 flex items-center px-3">
          <div className="-ml-6 h-5 w-5 rounded-full border border-surface-border bg-surface-bg" />
          <div className="mx-2 flex-1 border-t border-dashed border-surface-border" />
          <div className="-mr-6 h-5 w-5 rounded-full border border-surface-border bg-surface-bg" />
        </div>

        {/* Bottom Barcode & Copyable Reference */}
        <div className={cn('relative z-10 flex flex-wrap items-center justify-between gap-3', compact ? 'px-4 py-3' : 'px-5 py-4')}>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              <ShieldCheck className="h-3 w-3 text-emerald-500" aria-hidden="true" />
              <span>Pass Reference</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="truncate font-mono text-xs text-ink-primary">{booking.id}</span>
              <CopyButton value={booking.id} label="Copy pass reference" />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex h-8 items-end gap-[2px] rounded-lg border border-surface-border bg-surface-secondary px-2 py-1"
          >
            {bars.map((w, idx) => (
              <span
                key={idx}
                className="h-full rounded-[1px] bg-ink-primary/75"
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DigitalTicketPass;
