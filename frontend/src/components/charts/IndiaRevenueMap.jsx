import { Building2, Calendar, IndianRupee, MapPin, Ticket, TrendingUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Badge from '@/components/ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { useTheme } from '@/hooks/useTheme.js';
import {
  aggregateRevenueByCity,
  INDIA_ISLAND_CLUSTERS,
  INDIA_MAINLAND_PATH,
  INDIA_MAP_VIEWBOX,
} from '@/utils/indiaGeoData.js';
import { formatCurrency, formatNumber } from '@/utils/formatters.js';

export function IndiaRevenueMap({
  revenueEvents = [],
  title,
  subtitle,
}) {
  const { t } = useTranslation(['admin', 'events', 'common']);
  const { language } = useLanguage();
  const { isDark } = useTheme();

  const { activeCities, totalRevenue } = useMemo(
    () => aggregateRevenueByCity(revenueEvents),
    [revenueEvents]
  );

  const [selectedCityId, setSelectedCityId] = useState(null);
  const [hoveredCityId, setHoveredCityId] = useState(null);

  useEffect(() => {
    if (activeCities.length === 0) {
      setSelectedCityId(null);
      return;
    }
    const stillExists = activeCities.some((c) => c.id === selectedCityId);
    if (!stillExists) {
      setSelectedCityId(activeCities[0].id);
    }
  }, [activeCities, selectedCityId]);

  const selectedCity = useMemo(
    () => activeCities.find((c) => c.id === selectedCityId) || activeCities[0] || null,
    [activeCities, selectedCityId]
  );

  const hoveredCity = useMemo(
    () => activeCities.find((c) => c.id === hoveredCityId) || null,
    [activeCities, hoveredCityId]
  );

  const maxRevenue = useMemo(
    () => activeCities.reduce((max, c) => Math.max(max, c.revenue), 0),
    [activeCities]
  );

  const mapStroke = isDark ? '#3F3F46' : '#CBD5E1';
  const gridStroke = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(99,102,241,0.08)';
  const labelColor = isDark ? '#E4E4E7' : '#1E293B';

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-surface-border sm:flex-row sm:items-center">
        <div>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-indigo" aria-hidden="true" />
            <span>{title || t('admin:charts.indiaMapTitle', { defaultValue: 'India Revenue Geography Map' })}</span>
          </CardTitle>
          <p className="mt-1 text-xs text-ink-secondary">
            {subtitle ||
              t('admin:charts.indiaMapSubtitle', {
                defaultValue: 'Click any city pin on the map to inspect its live revenue, ticket demand, and events.',
              })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="indigo">
            {activeCities.length} {t('admin:charts.activeCities', { defaultValue: 'Active Cities' })}
          </Badge>
          <Badge variant="success">{formatCurrency(totalRevenue, language)}</Badge>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {activeCities.length === 0 ? (
          <div className="flex h-80 items-center justify-center p-6 text-sm text-ink-secondary">
            {t('admin:revenue.noData')}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Interactive India SVG Map */}
            <div className="relative flex flex-col justify-between border-b border-surface-border bg-surface-secondary/50 p-4 lg:col-span-7 lg:border-b-0 lg:border-r">
              <div className="relative mx-auto w-full max-w-[520px]">
                <svg
                  viewBox={INDIA_MAP_VIEWBOX}
                  role="img"
                  aria-label="Interactive India city revenue map"
                  className="h-auto w-full select-none drop-shadow-md"
                >
                  <defs>
                    <linearGradient id="indiaLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={isDark ? '#1E1B4B' : '#EEF2FF'} />
                      <stop offset="55%" stopColor={isDark ? '#181826' : '#F8FAFC'} />
                      <stop offset="100%" stopColor={isDark ? '#0F172A' : '#E0F2FE'} />
                    </linearGradient>
                    <radialGradient id="indiaPinGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                    </radialGradient>
                    <clipPath id="indiaLandClip">
                      <path d={INDIA_MAINLAND_PATH} />
                    </clipPath>
                  </defs>

                  {/* Mainland India Silhouette */}
                  <path
                    d={INDIA_MAINLAND_PATH}
                    fill="url(#indiaLandGrad)"
                    stroke={mapStroke}
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />

                  {/* Subtle architectural geographic grid clipped inside India */}
                  <g clipPath="url(#indiaLandClip)" stroke={gridStroke} strokeWidth="1">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <line key={`h-${i}`} x1="0" y1={i * 55} x2="560" y2={i * 55} />
                    ))}
                    {Array.from({ length: 11 }).map((_, i) => (
                      <line key={`v-${i}`} x1={i * 55} y1="0" x2={i * 55} y2="620" />
                    ))}
                  </g>

                  {/* Island Clusters */}
                  {INDIA_ISLAND_CLUSTERS.map((cluster) => (
                    <g key={cluster.name}>
                      {cluster.points.map((pt, idx) => (
                        <circle
                          key={`${cluster.name}-${idx}`}
                          cx={pt.x}
                          cy={pt.y}
                          r="2.8"
                          fill="url(#indiaLandGrad)"
                          stroke={mapStroke}
                          strokeWidth="1.2"
                        />
                      ))}
                    </g>
                  ))}

                  {/* Hub-to-hub light lines connecting top metro cities */}
                  {activeCities.slice(0, 5).map((city, i, arr) => {
                    const next = arr[(i + 1) % arr.length];
                    if (!next || arr.length < 2) return null;
                    return (
                      <line
                        key={`arc-${city.id}-${next.id}`}
                        x1={city.x}
                        y1={city.y}
                        x2={next.x}
                        y2={next.y}
                        stroke={isDark ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.16)'}
                        strokeDasharray="3 4"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Interactive City Markers */}
                  {activeCities.map((city) => {
                    const ratio = maxRevenue > 0 ? city.revenue / maxRevenue : 0.2;
                    const radius = 5.5 + ratio * 7.5;
                    const isSelected = selectedCity?.id === city.id;
                    const isHovered = hoveredCity?.id === city.id;
                    const showLabel = isSelected || isHovered || ratio >= 0.35;
                    const pinColor = isSelected
                      ? '#22D3EE'
                      : ratio >= 0.65
                        ? '#6366F1'
                        : '#8B5CF6';

                    return (
                      <g
                        key={city.id}
                        transform={`translate(${city.x}, ${city.y})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${city.name}: ${formatCurrency(city.revenueFixed, language)}`}
                        onClick={() => setSelectedCityId(city.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedCityId(city.id);
                          }
                        }}
                        onMouseEnter={() => setHoveredCityId(city.id)}
                        onMouseLeave={() => setHoveredCityId(null)}
                        className="cursor-pointer focus:outline-none"
                      >
                        {/* Outer aura */}
                        <circle
                          r={radius + (isSelected ? 11 : 6)}
                          fill="url(#indiaPinGlow)"
                          opacity={isSelected || isHovered ? 1 : 0.55}
                        />
                        {isSelected ? (
                          <circle
                            r={radius + 5}
                            fill="none"
                            stroke="#22D3EE"
                            strokeWidth="1.75"
                            strokeDasharray="3 2"
                          />
                        ) : null}
                        <circle
                          r={radius}
                          fill={pinColor}
                          stroke={isDark ? '#09090B' : '#FFFFFF'}
                          strokeWidth="2"
                        />
                        {showLabel ? (
                          <text
                            x={radius + 6}
                            y={3}
                            fill={labelColor}
                            fontSize={isSelected ? '11.5' : '10'}
                            fontWeight={isSelected ? '700' : '600'}
                            className="pointer-events-none select-none"
                            style={{
                              paintOrder: 'stroke',
                              stroke: isDark ? '#111116' : '#FFFFFF',
                              strokeWidth: 3,
                            }}
                          >
                            {city.name}
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                </svg>

                {/* Hover Tooltip Overlay */}
                {hoveredCity ? (
                  <div
                    className="pointer-events-none absolute right-3 top-3 z-20 rounded-xl border border-surface-border bg-surface-card/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur"
                  >
                    <p className="font-bold text-ink-primary">
                      {hoveredCity.name}, {hoveredCity.state}
                    </p>
                    <p className="mt-1 font-semibold text-emerald-500">
                      {formatCurrency(hoveredCity.revenueFixed, language)}
                    </p>
                    <p className="text-ink-secondary">
                      {formatNumber(hoveredCity.ticketsSold, language)} tickets ·{' '}
                      {hoveredCity.eventsCount} events
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Clickable City Pills Bar */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {activeCities.map((city) => {
                  const active = selectedCity?.id === city.id;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => setSelectedCityId(city.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                        active
                          ? 'border-brand-cyan bg-brand-cyan/15 text-ink-primary shadow-sm'
                          : 'border-surface-border bg-surface-card text-ink-secondary hover:border-brand-indigo/50 hover:text-ink-primary'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          active ? 'bg-brand-cyan' : 'bg-brand-indigo'
                        }`}
                      />
                      <span>{city.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected City Revenue Breakdown Panel */}
            <div className="flex flex-col justify-between p-5 lg:col-span-5">
              {selectedCity ? (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-medium text-brand-indigo">
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{selectedCity.state}</span>
                      </div>
                      <h3 className="mt-1 text-2xl font-bold text-ink-primary">
                        {selectedCity.name}
                      </h3>
                    </div>
                    <Badge variant="cyan">{selectedCity.sharePct}% share</Badge>
                  </div>

                  {/* Key Metrics for Selected City */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-surface-border bg-surface-secondary p-3.5">
                      <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
                        <IndianRupee className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{t('admin:revenue.summaryRevenue')}</span>
                      </p>
                      <p className="mt-1 text-lg font-bold text-emerald-500">
                        {formatCurrency(selectedCity.revenueFixed, language)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-surface-border bg-surface-secondary p-3.5">
                      <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
                        <Ticket className="h-3.5 w-3.5 text-brand-indigo" />
                        <span>{t('admin:revenue.summaryTickets')}</span>
                      </p>
                      <p className="mt-1 text-lg font-bold text-ink-primary">
                        {formatNumber(selectedCity.ticketsSold, language)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-surface-border bg-surface-secondary p-3.5">
                      <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
                        <Calendar className="h-3.5 w-3.5 text-brand-cyan" />
                        <span>{t('admin:revenue.summaryEvents')}</span>
                      </p>
                      <p className="mt-1 text-lg font-bold text-ink-primary">
                        {formatNumber(selectedCity.eventsCount, language)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-surface-border bg-surface-secondary p-3.5">
                      <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
                        <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
                        <span>Seat Fill Rate</span>
                      </p>
                      <p className="mt-1 text-lg font-bold text-ink-primary">
                        {selectedCity.occupancyPct}%
                      </p>
                    </div>
                  </div>

                  {/* City Events List */}
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Events in {selectedCity.name}
                    </p>
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {selectedCity.events.map((ev) => (
                        <div
                          key={ev.eventId}
                          className="flex items-center justify-between gap-3 rounded-xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink-primary">{ev.name}</p>
                            <p className="mt-0.5 text-ink-muted">
                              {ev.category} · {formatNumber(ev.ticketsSold, language)} sold
                            </p>
                          </div>
                          <span className="shrink-0 font-bold text-emerald-500">
                            {formatCurrency(ev.revenueFixed, language)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default IndiaRevenueMap;
