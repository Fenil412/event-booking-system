import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { useTheme } from '@/hooks/useTheme.js';
import { formatCurrency, formatNumber } from '@/utils/formatters.js';

const CHART_COLORS = [
  '#6366F1',
  '#22D3EE',
  '#10B981',
  '#7C3AED',
  '#F59E0B',
  '#EC4899',
  '#3B82F6',
  '#14B8A6',
];

function useChartPalette() {
  const { isDark } = useTheme();
  return {
    grid: isDark ? '#27272A' : '#E2E8F0',
    axis: isDark ? '#A1A1AA' : '#64748B',
    text: isDark ? '#FAFAFA' : '#0F172A',
    tileStroke: isDark ? '#18181F' : '#FFFFFF',
  };
}

function ChartTooltipCard({ title, rows = [] }) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface-card px-3.5 py-2.5 text-xs text-ink-primary shadow-xl">
      {title ? <p className="mb-1.5 font-semibold text-ink-primary">{title}</p> : null}
      <div className="space-y-1">
        {rows.map((row, idx) => (
          <div key={`${row.label}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-ink-secondary">
              {row.color ? (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: row.color }}
                />
              ) : null}
              <span>{row.label}</span>
            </span>
            <span className="font-bold text-ink-primary">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 1. Radar Chart: Category Revenue Index vs Seat Occupancy % */
export function CategoryRadarChart({
  data = [],
  title = 'Category Performance Radar',
}) {
  const palette = useChartPalette();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-ink-secondary">—</div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
                <PolarGrid stroke={palette.grid} />
                <PolarAngleAxis dataKey="category" tick={{ fill: palette.axis, fontSize: 11 }} />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: palette.axis, fontSize: 10 }}
                />
                <Radar
                  name="Revenue Index (%)"
                  dataKey="revenueScore"
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.35}
                />
                <Radar
                  name="Seat Fill (%)"
                  dataKey="occupancyPct"
                  stroke="#22D3EE"
                  fill="#22D3EE"
                  fillOpacity={0.28}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0]?.payload;
                    return (
                      <ChartTooltipCard
                        title={item?.category}
                        rows={payload.map((p) => ({
                          label: p.name,
                          value: `${p.value}%`,
                          color: p.color,
                        }))}
                      />
                    );
                  }}
                />
                <Legend
                  formatter={(v) => (
                    <span className="text-xs font-medium text-ink-primary">{v}</span>
                  )}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** 2. Dual-Axis Composed Chart: Revenue Bars + Tickets Sold Trend Line */
export function RevenueTicketsComposedChart({
  data = [],
  title = 'Revenue vs Tickets Correlation',
}) {
  const palette = useChartPalette();
  const { language } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-ink-secondary">—</div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis dataKey="name" tick={{ fill: palette.axis, fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fill: palette.axis, fontSize: 11 }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: palette.axis, fontSize: 11 }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0]?.payload;
                    return (
                      <ChartTooltipCard
                        title={item?.fullName || item?.name}
                        rows={[
                          {
                            label: 'Revenue',
                            value: formatCurrency(item?.revenue ?? 0, language),
                            color: '#6366F1',
                          },
                          {
                            label: 'Tickets Sold',
                            value: formatNumber(item?.ticketsSold ?? 0, language),
                            color: '#10B981',
                          },
                        ]}
                      />
                    );
                  }}
                />
                <Legend
                  formatter={(v) => (
                    <span className="text-xs font-medium text-ink-primary">{v}</span>
                  )}
                />
                <Bar
                  yAxisId="left"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  fill="#6366F1"
                  radius={[6, 6, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="ticketsSold"
                  name="Tickets Sold"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#10B981' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** 3. Bubble Scatter Chart: Ticket Price vs Demand Volume (Bubble size = Revenue) */
export function PriceDemandScatterChart({
  data = [],
  title = 'Ticket Price vs Demand Matrix',
}) {
  const palette = useChartPalette();
  const { language } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-ink-secondary">—</div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 12, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={palette.grid} />
                <XAxis
                  type="number"
                  dataKey="ticketPrice"
                  name="Ticket Price"
                  tick={{ fill: palette.axis, fontSize: 11 }}
                />
                <YAxis
                  type="number"
                  dataKey="ticketsSold"
                  name="Tickets Sold"
                  tick={{ fill: palette.axis, fontSize: 11 }}
                />
                <ZAxis type="number" dataKey="revenue" range={[60, 420]} name="Revenue" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0]?.payload;
                    return (
                      <ChartTooltipCard
                        title={item?.name}
                        rows={[
                          {
                            label: 'Ticket Price',
                            value: formatCurrency(item?.ticketPrice ?? 0, language),
                            color: '#22D3EE',
                          },
                          {
                            label: 'Tickets Sold',
                            value: formatNumber(item?.ticketsSold ?? 0, language),
                            color: '#6366F1',
                          },
                          {
                            label: 'Revenue',
                            value: formatCurrency(item?.revenue ?? 0, language),
                            color: '#10B981',
                          },
                          {
                            label: 'Seat Fill',
                            value: `${item?.fillPct ?? 0}%`,
                            color: '#F59E0B',
                          },
                        ]}
                      />
                    );
                  }}
                />
                <Scatter name="Events" data={data} fill="#22D3EE">
                  {data.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** 4. Radial Gauge Rings: Category Seat Fill Utilization */
export function CategoryOccupancyRadialChart({
  data = [],
  title = 'Seat Occupancy Gauge by Category',
}) {
  const radialData = data.slice(0, 6).map((item, idx) => ({
    ...item,
    fill: CHART_COLORS[idx % CHART_COLORS.length],
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {radialData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-ink-secondary">—</div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
            <div className="h-64 w-full sm:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="22%"
                  outerRadius="95%"
                  barSize={12}
                  data={radialData}
                >
                  <RadialBar
                    background={{ fill: 'rgba(148,163,184,0.14)' }}
                    clockWise
                    dataKey="occupancyPct"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0]?.payload;
                      return (
                        <ChartTooltipCard
                          title={item?.category}
                          rows={[
                            {
                              label: 'Seat Fill',
                              value: `${item?.occupancyPct ?? 0}%`,
                              color: item?.fill,
                            },
                            {
                              label: 'Tickets Sold',
                              value: item?.ticketsSold ?? 0,
                              color: '#22D3EE',
                            },
                          ]}
                        />
                      );
                    }}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 sm:col-span-5">
              {radialData.map((entry) => (
                <div
                  key={entry.category}
                  className="flex items-center justify-between rounded-xl border border-surface-border bg-surface-secondary px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-ink-primary">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: entry.fill }}
                    />
                    <span>{entry.category}</span>
                  </span>
                  <span className="font-bold text-ink-primary">{entry.occupancyPct}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const TREEMAP_TILE_COLORS = [
  '#4F46E5',
  '#0891B2',
  '#059669',
  '#7C3AED',
  '#D97706',
  '#DB2777',
  '#2563EB',
  '#0D9488',
];

function CustomTreemapTile(props) {
  const { depth, x, y, width, height, index, name, stroke, tileColor } = props;
  if (depth === 0 || !name || width <= 4 || height <= 4) return null;

  const fill = tileColor || TREEMAP_TILE_COLORS[index % TREEMAP_TILE_COLORS.length];
  const isHorizontalFit = width >= 62 && height >= 32;
  const isVerticalFit = !isHorizontalFit && width >= 24 && height >= 56;
  const displayName =
    name.length > Math.floor(width / 7.5) && isHorizontalFit
      ? `${name.slice(0, Math.max(4, Math.floor(width / 8.5)))}…`
      : name;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill}
        stroke={stroke}
        strokeWidth={2}
        rx={8}
        ry={8}
      />
      {isHorizontalFit ? (
        <text
          x={x + 12}
          y={y + 24}
          fill="#FFFFFF"
          stroke="none"
          fontSize={width >= 130 ? 13 : 11}
          fontWeight={600}
          style={{ paintOrder: 'normal' }}
        >
          {displayName}
        </text>
      ) : isVerticalFit ? (
        <text
          x={x + width / 2}
          y={y + height / 2}
          fill="#FFFFFF"
          stroke="none"
          fontSize={10.5}
          fontWeight={600}
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(-90 ${x + width / 2} ${y + height / 2})`}
        >
          {name.length > Math.floor(height / 7)
            ? `${name.slice(0, Math.max(4, Math.floor(height / 8)))}…`
            : name}
        </text>
      ) : null}
    </g>
  );
}

/** 5. Proportional Revenue Treemap by Category */
export function CategoryRevenueTreemap({
  data = [],
  title = 'Revenue Share Treemap by Category',
}) {
  const palette = useChartPalette();
  const { language } = useLanguage();
  const coloredData = data.map((item, idx) => ({
    ...item,
    tileColor: TREEMAP_TILE_COLORS[idx % TREEMAP_TILE_COLORS.length],
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {coloredData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-sm text-ink-secondary">—</div>
        ) : (
          <div className="space-y-4">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <Treemap
                  data={coloredData}
                  dataKey="size"
                  nameKey="name"
                  isAnimationActive={false}
                  stroke={palette.tileStroke}
                  content={<CustomTreemapTile stroke={palette.tileStroke} />}
                >
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item = payload[0]?.payload;
                      return (
                        <ChartTooltipCard
                          title={item?.name}
                          rows={[
                            {
                              label: 'Revenue',
                              value: formatCurrency(item?.size ?? 0, language),
                              color: '#10B981',
                            },
                            {
                              label: 'Tickets Sold',
                              value: formatNumber(item?.ticketsSold ?? 0, language),
                              color: '#6366F1',
                            },
                            {
                              label: 'Events',
                              value: formatNumber(item?.eventsCount ?? 0, language),
                              color: '#22D3EE',
                            },
                          ]}
                        />
                      );
                    }}
                  />
                </Treemap>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-surface-border pt-3">
              {coloredData.map((item) => (
                <div
                  key={item.name}
                  className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-surface-secondary px-2.5 py-1.5 text-xs"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: item.tileColor }}
                  />
                  <span className="font-medium text-ink-primary">{item.name}</span>
                  <span className="font-semibold text-emerald-500">
                    {formatCurrency(item.size, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
