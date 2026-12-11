import Decimal from 'decimal.js';
import { Box } from 'lucide-react';
import { useMemo, useState } from 'react';
import Badge from '@/components/ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { useTheme } from '@/hooks/useTheme.js';
import { analyticsService } from '@/services/analyticsService.js';
import { formatCurrency, formatNumber } from '@/utils/formatters.js';

const PILLAR_PALETTE = [
  { front: '#6366F1', top: '#818CF8', side: '#4338CA' },
  { front: '#22D3EE', top: '#67E8F9', side: '#0891B2' },
  { front: '#7C3AED', top: '#A78BFA', side: '#5B21B6' },
  { front: '#10B981', top: '#34D399', side: '#047857' },
  { front: '#3B82F6', top: '#60A5FA', side: '#1D4ED8' },
  { front: '#F59E0B', top: '#FBBF24', side: '#B45309' },
  { front: '#EC4899', top: '#F472B6', side: '#BE185D' },
  { front: '#14B8A6', top: '#2DD4BF', side: '#0F766E' },
];

export function Isometric3DRevenueChart({
  revenueEvents = [],
  title = '3D Revenue Pillars',
  subtitle = 'Interactive 3D extruded revenue comparison across top events and categories.',
}) {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const [mode, setMode] = useState('events');
  const [tiltEnabled, setTiltEnabled] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo(() => {
    if (mode === 'categories') {
      return analyticsService.buildCategoryAnalytics(revenueEvents).slice(0, 8).map((c) => ({
        key: c.category,
        label: c.category,
        shortLabel: c.category.length > 11 ? `${c.category.slice(0, 10)}…` : c.category,
        revenue: c.revenue,
        revenueFixed: c.revenueFixed,
        ticketsSold: c.ticketsSold,
        subtitle: `${c.eventsCount} events · ${c.occupancyPct}% filled`,
      }));
    }

    return [...revenueEvents]
      .sort((a, b) => new Decimal(b.revenue || '0').comparedTo(new Decimal(a.revenue || '0')))
      .slice(0, 7)
      .map((ev) => ({
        key: ev.eventId,
        label: ev.name,
        shortLabel: ev.name.length > 11 ? `${ev.name.slice(0, 10)}…` : ev.name,
        revenue: new Decimal(ev.revenue || '0').toNumber(),
        revenueFixed: new Decimal(ev.revenue || '0').toFixed(2),
        ticketsSold: Number(ev.ticketsSold || 0),
        subtitle: `${ev.category} · ${ev.venue}`,
      }));
  }, [revenueEvents, mode]);

  const maxRevenue = useMemo(
    () => items.reduce((max, item) => Math.max(max, item.revenue), 0),
    [items]
  );

  const focusedItem = items[activeIndex] || items[0] || null;
  const baselineY = 235;
  const maxBarHeight = 175;
  const barWidth = 42;
  const depthX = 16;
  const depthY = 12;
  const startX = 48;
  const spacing = items.length > 0 ? Math.min(82, 540 / Math.max(items.length, 1)) : 75;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-surface-border sm:flex-row sm:items-center">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Box className="h-5 w-5 text-brand-violet" aria-hidden="true" />
            <span>{title}</span>
          </CardTitle>
          <p className="mt-1 text-xs text-ink-secondary">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-surface-border bg-surface-secondary p-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('events');
                setActiveIndex(0);
              }}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                mode === 'events' ? 'bg-brand-indigo text-white' : 'text-ink-secondary'
              }`}
            >
              Events
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('categories');
                setActiveIndex(0);
              }}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                mode === 'categories' ? 'bg-brand-indigo text-white' : 'text-ink-secondary'
              }`}
            >
              Categories
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTiltEnabled((v) => !v)}
            className="rounded-xl border border-surface-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-muted"
          >
            {tiltEnabled ? '3D Stage: On' : '3D Stage: Flat'}
          </button>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        {items.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-ink-secondary">
            —
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className="overflow-hidden rounded-2xl border border-surface-border bg-surface-secondary/50 p-3"
              style={{ perspective: '1000px' }}
            >
              <div
                className="transition-transform duration-500 ease-out"
                style={{
                  transform: tiltEnabled ? 'rotateX(10deg)' : 'rotateX(0deg)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <svg
                  viewBox="0 0 640 295"
                  role="img"
                  aria-label="3D isometric revenue pillar chart"
                  className="h-auto w-full select-none"
                >
                  {/* Isometric Floor Plane */}
                  <polygon
                    points={`24,${baselineY + 12} ${startX + items.length * spacing + 25},${baselineY + 12} ${startX + items.length * spacing + 45},${baselineY - 10} 44,${baselineY - 10}`}
                    fill={isDark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.07)'}
                    stroke={isDark ? '#27272A' : '#E2E8F0'}
                    strokeWidth="1"
                  />

                  {/* Subtle horizontal reference gridlines */}
                  {[0.25, 0.5, 0.75, 1].map((frac) => {
                    const gy = baselineY - frac * maxBarHeight;
                    return (
                      <line
                        key={frac}
                        x1="28"
                        y1={gy}
                        x2="612"
                        y2={gy}
                        stroke={isDark ? 'rgba(161,161,170,0.12)' : 'rgba(100,116,139,0.15)'}
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {items.map((item, idx) => {
                    const ratio = maxRevenue > 0 ? item.revenue / maxRevenue : 0;
                    const h = Math.max(14, Math.round(ratio * maxBarHeight));
                    const x = startX + idx * spacing;
                    const yTop = baselineY - h;
                    const colors = PILLAR_PALETTE[idx % PILLAR_PALETTE.length];
                    const isActive = idx === activeIndex;

                    const frontPoints = `${x},${yTop} ${x + barWidth},${yTop} ${x + barWidth},${baselineY} ${x},${baselineY}`;
                    const topPoints = `${x},${yTop} ${x + depthX},${yTop - depthY} ${x + barWidth + depthX},${yTop - depthY} ${x + barWidth},${yTop}`;
                    const sidePoints = `${x + barWidth},${yTop} ${x + barWidth + depthX},${yTop - depthY} ${x + barWidth + depthX},${baselineY - depthY} ${x + barWidth},${baselineY}`;

                    return (
                      <g
                        key={item.key}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => setActiveIndex(idx)}
                        className="cursor-pointer transition-opacity"
                        opacity={activeIndex === idx ? 1 : 0.88}
                      >
                        {/* Drop shadow */}
                        <ellipse
                          cx={x + barWidth / 2 + 8}
                          cy={baselineY + 6}
                          rx={barWidth * 0.55}
                          ry="5"
                          fill="rgba(0,0,0,0.22)"
                        />

                        {/* Right Side Face */}
                        <polygon
                          points={sidePoints}
                          fill={colors.side}
                          stroke={isActive ? '#FFFFFF' : 'none'}
                          strokeWidth={isActive ? 1 : 0}
                        />
                        {/* Top Diamond Cap */}
                        <polygon
                          points={topPoints}
                          fill={colors.top}
                          stroke={isActive ? '#FFFFFF' : 'none'}
                          strokeWidth={isActive ? 1.2 : 0}
                        />
                        {/* Front Pillar Face */}
                        <polygon
                          points={frontPoints}
                          fill={colors.front}
                          stroke={isActive ? '#FFFFFF' : 'none'}
                          strokeWidth={isActive ? 1.2 : 0}
                        />

                        {/* Value Tag */}
                        <text
                          x={x + barWidth / 2 + depthX / 2}
                          y={yTop - depthY - 8}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="700"
                          fill={isDark ? '#FAFAFA' : '#0F172A'}
                        >
                          {item.ticketsSold} tkt
                        </text>

                        {/* X-axis label */}
                        <text
                          x={x + barWidth / 2}
                          y={baselineY + 28}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight={isActive ? '700' : '500'}
                          fill={isDark ? '#D4D4D8' : '#334155'}
                        >
                          {item.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {focusedItem ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-surface-border bg-surface-secondary px-4 py-3 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink-primary">{focusedItem.label}</p>
                  <p className="mt-0.5 truncate text-ink-secondary">{focusedItem.subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="indigo">
                    {formatNumber(focusedItem.ticketsSold, language)} tickets
                  </Badge>
                  <Badge variant="success">
                    {formatCurrency(focusedItem.revenueFixed, language)}
                  </Badge>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default Isometric3DRevenueChart;
