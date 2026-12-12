import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, RefreshCw } from 'lucide-react';
import { Component } from 'react';
import { useTranslation } from 'react-i18next';
import LordIcon from '@/components/common/LordIcon.jsx';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { cn } from '@/utils/cn.js';

const VARIANT_LORDICON = {
  events: 'calendar',
  bookings: 'ticket',
  search: 'search',
  audit: 'shield',
  error: 'bell',
  default: 'sparkles',
};

export function EmptyState({
  icon: Icon = Inbox,
  variant = 'default',
  lordicon,
  title,
  description,
  action,
  className,
}) {
  const iconName = lordicon || VARIANT_LORDICON[variant];
  const isError = variant === 'error';

  return (
    <Card
      className={cn(
        'relative flex flex-col items-center justify-center overflow-hidden p-10 text-center',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-mesh-aurora opacity-35"
      />
      <div
        className={cn(
          'relative z-10 mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border shadow-sm',
          isError
            ? 'border-rose-500/25 bg-[var(--error-bg)] text-[var(--error)]'
            : 'border-brand-indigo/25 bg-brand-indigo/10 text-brand-indigo'
        )}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
        {iconName ? (
          <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-surface-border bg-surface-card shadow-sm">
            <LordIcon name={iconName} size={14} playOnMount />
          </span>
        ) : null}
      </div>
      <h3 className="relative z-10 text-base font-semibold text-ink-primary">{title}</h3>
      {description ? (
        <p className="relative z-10 mt-1.5 max-w-md text-sm text-ink-secondary">{description}</p>
      ) : null}
      {action ? <div className="relative z-10 mt-5 flex flex-wrap justify-center gap-2.5">{action}</div> : null}
    </Card>
  );
}

export function ErrorState({
  title,
  description = 'Please check your connection or retry loading this section.',
  onRetry,
  retryLabel,
  className,
}) {
  const { t } = useTranslation('common');
  return (
    <EmptyState
      icon={AlertTriangle}
      variant="error"
      title={title || t('errors.generic')}
      description={description}
      className={className}
      action={
        onRetry ? (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{retryLabel || t('actions.retry')}</span>
          </Button>
        ) : null
      }
    />
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  const { t } = useTranslation('common');
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className="mt-6 flex items-center justify-between gap-4 border-t border-surface-border pt-4">
      <p className="text-xs text-ink-secondary">
        {t('pagination.pageOf', { page, totalPages })}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('actions.previous')}</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span>{t('actions.next')}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, accent = 'indigo' }) {
  const accents = {
    indigo: {
      iconBox: 'bg-brand-indigo/12 text-brand-indigo border-brand-indigo/25',
      stripe: 'from-brand-indigo via-brand-violet to-brand-cyan',
    },
    emerald: {
      iconBox: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/25',
      stripe: 'from-emerald-500 via-teal-400 to-cyan-400',
    },
    amber: {
      iconBox: 'bg-amber-500/12 text-amber-500 border-amber-500/25',
      stripe: 'from-amber-500 via-orange-400 to-rose-400',
    },
    rose: {
      iconBox: 'bg-rose-500/12 text-rose-500 border-rose-500/25',
      stripe: 'from-rose-500 via-pink-500 to-violet-500',
    },
    cyan: {
      iconBox: 'bg-cyan-500/12 text-cyan-500 border-cyan-500/25',
      stripe: 'from-cyan-500 via-blue-500 to-indigo-500',
    },
  };
  const palette = accents[accent] || accents.indigo;

  return (
    <Card
      data-ui="reui-kpi-card"
      className="glassy-surface-premium group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-indigo/35"
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r opacity-75 transition-opacity group-hover:opacity-100',
          palette.stripe
        )}
      />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink-primary">{value}</p>
          {subtitle ? <p className="mt-1 text-xs text-ink-muted">{subtitle}</p> : null}
        </div>
        {Icon ? (
          <div
            className={cn(
              'rounded-xl border p-2.5 transition-transform duration-300 group-hover:scale-110',
              palette.iconBox
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
      </div>
    </Card>
  );
}

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-mesh-aurora flex min-h-[60vh] items-center justify-center p-6">
          <Card variant="elevated" className="max-w-md border-rose-500/25 p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-[var(--error-bg)] text-[var(--error)]">
              <AlertTriangle className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-ink-primary">Unexpected UI Error</h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Something interrupted rendering on this screen. Try resetting the view or reloading.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => this.setState({ hasError: false })}
              >
                Try Again
              </Button>
              <Button onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Reload</span>
              </Button>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
