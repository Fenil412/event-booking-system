import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { useTheme } from '@/hooks/useTheme.js';
import { formatCurrency, formatNumber } from '@/utils/formatters.js';

function useChartTheme() {
  const { isDark } = useTheme();
  return {
    grid: isDark ? '#27272A' : '#E2E8F0',
    axis: isDark ? '#A1A1AA' : '#64748B',
    tooltipBg: isDark ? '#18181F' : '#FFFFFF',
    tooltipBorder: isDark ? '#27272A' : '#E2E8F0',
    text: isDark ? '#FAFAFA' : '#0F172A',
  };
}

function CustomChartTooltip({ active, payload, label, formatValue }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-surface-border bg-surface-card px-3.5 py-2.5 text-xs text-ink-primary shadow-xl">
      {label ? <p className="mb-1.5 font-semibold text-ink-primary">{label}</p> : null}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={`${entry.name}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-ink-secondary">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color || entry.payload?.color || '#6366F1' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-bold text-ink-primary">
              {formatValue ? formatValue(entry.value) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventRevenueBarChart({ title, data = [] }) {
  const chart = useChartTheme();
  const { language } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-ink-secondary">
            —
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="name" tick={{ fill: chart.axis, fontSize: 12 }} />
                <YAxis tick={{ fill: chart.axis, fontSize: 12 }} />
                <Tooltip
                  content={
                    <CustomChartTooltip
                      formatValue={(value) => formatCurrency(value, language)}
                    />
                  }
                />
                <Bar dataKey="revenue" fill="#6366F1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function TicketsSoldAreaChart({ title, data = [] }) {
  const chart = useChartTheme();
  const { language } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-ink-secondary">
            —
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <defs>
                  <linearGradient id="ticketsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="name" tick={{ fill: chart.axis, fontSize: 12 }} />
                <YAxis tick={{ fill: chart.axis, fontSize: 12 }} />
                <Tooltip
                  content={
                    <CustomChartTooltip
                      formatValue={(value) => formatNumber(value, language)}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="ticketsSold"
                  stroke="#22D3EE"
                  strokeWidth={2.5}
                  fill="url(#ticketsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function BookingStatusDonutChart({ title, data = [] }) {
  const { language } = useLanguage();
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-ink-secondary">
            —
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                  >
                    {data.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <CustomChartTooltip
                        formatValue={(value) => formatNumber(value, language)}
                      />
                    }
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="text-xs font-medium text-ink-primary">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-surface-border pt-3">
              {data.map((entry) => (
                <div
                  key={entry.name}
                  className="flex items-center justify-between rounded-xl border border-surface-border bg-surface-secondary px-3.5 py-2 text-xs"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-ink-secondary">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    {entry.name}
                  </span>
                  <span className="font-bold text-ink-primary">
                    {formatNumber(entry.value, language)}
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
