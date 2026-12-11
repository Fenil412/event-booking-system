import { Box, Calendar, MapPin, ShieldCheck, Sparkles, Ticket } from 'lucide-react';
import { Component, lazy, Suspense, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import Badge from '@/components/ui/Badge.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { HERO_EVENT_IMAGE } from '@/utils/constants.js';
import { formatDateTime, formatNumber } from '@/utils/formatters.js';

const LazySpline = lazy(() => import('@splinetool/react-spline'));

class SplineErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Interactive 3D Digital Pass & optional lazy-loaded Spline 3D Scene.
 * Uses CSS 3D transforms immediately at zero bundle cost; loads @splinetool/react-spline
 * only on demand when a configured Spline scene URL is active and in view.
 */
export function SplineTicketShowcase({ featuredEvent, totalUpcoming = 0, totalSeats = 0 }) {
  const { language } = useLanguage();
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [splineRequested, setSplineRequested] = useState(false);
  const { ref: inViewRef, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

  const configuredSceneUrl = import.meta.env.VITE_SPLINE_SCENE_URL || '';
  const canAttemptSpline = Boolean(configuredSceneUrl && splineRequested && inView);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 10).toFixed(2)),
      ry: Number((x * 12).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const ticketPass = (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      data-cursor="card"
      className="relative mx-auto w-full max-w-md"
      style={{ perspective: '1200px' }}
    >
      <div
        className="relative overflow-hidden rounded-3xl border border-surface-border bg-surface-card p-3.5 shadow-2xl transition-transform duration-300 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Foil ambient highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brand-cyan/20 blur-2xl"
        />

        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-muted">
          <img
            src={featuredEvent?.imageUrl || HERO_EVENT_IMAGE}
            alt={featuredEvent?.name || 'Velora Live Pass'}
            fetchpriority="high"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
            <Badge variant="indigo" className="bg-black/65 text-white backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-brand-cyan" aria-hidden="true" />
              <span>{featuredEvent?.category || 'Live Pass'}</span>
            </Badge>
            {configuredSceneUrl ? (
              <button
                type="button"
                onClick={() => setSplineRequested((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/80"
              >
                <Box className="h-3 w-3 text-brand-cyan" aria-hidden="true" />
                <span>{splineRequested ? 'Pass View' : '3D Spline'}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                <Box className="h-3 w-3 text-brand-cyan" aria-hidden="true" />
                <span>3D Interactive Pass</span>
              </span>
            )}
          </div>

          <div className="absolute bottom-3 left-3 right-3 text-white">
            <p className="truncate text-base font-bold">
              {featuredEvent?.name || 'Velora Live Experience'}
            </p>
            {featuredEvent ? (
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-white/80">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-brand-cyan" aria-hidden="true" />
                  {formatDateTime(featuredEvent.date, language)}
                </span>
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 text-brand-indigo" aria-hidden="true" />
                  {featuredEvent.venue}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Perforated ticket divider */}
        <div className="relative my-3 flex items-center">
          <div className="h-px w-full border-t border-dashed border-surface-border" />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-surface-border bg-surface-secondary px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-indigo/10 text-brand-indigo">
              <Ticket className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-ink-secondary">Live Inventory</p>
              <p className="text-sm font-bold text-ink-primary">
                {formatNumber(totalUpcoming, language)} Events ·{' '}
                {formatNumber(totalSeats, language)} Seats
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-500">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Atomic Lock</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div ref={inViewRef} className="w-full">
      {canAttemptSpline ? (
        <SplineErrorBoundary fallback={ticketPass}>
          <div className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-3xl border border-surface-border bg-surface-card shadow-2xl">
            <Suspense fallback={ticketPass}>
              <LazySpline scene={configuredSceneUrl} />
            </Suspense>
            <button
              type="button"
              onClick={() => setSplineRequested(false)}
              className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md"
            >
              Pass View
            </button>
          </div>
        </SplineErrorBoundary>
      ) : (
        ticketPass
      )}
    </div>
  );
}

export default SplineTicketShowcase;
