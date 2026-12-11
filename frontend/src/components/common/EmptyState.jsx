import { AlertTriangle, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { Component } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '@/components/ui/Button.jsx';
import { Card } from '@/components/ui/Card.jsx';
import { cn } from '@/utils/cn.js';

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <Card
      className={cn(
        'flex flex-col items-center justify-center p-10 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-indigo/10 text-brand-indigo">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm text-ink-secondary">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </Card>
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
    indigo: 'bg-brand-indigo/10 text-brand-indigo',
    emerald: 'bg-emerald-500/10 text-emerald-500',
    amber: 'bg-amber-500/10 text-amber-500',
    rose: 'bg-rose-500/10 text-rose-500',
    cyan: 'bg-cyan-500/10 text-cyan-500',
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink-primary">{value}</p>
          {subtitle ? <p className="mt-1 text-xs text-ink-muted">{subtitle}</p> : null}
        </div>
        {Icon ? (
          <div className={cn('rounded-xl p-2.5', accents[accent] || accents.indigo)}>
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
        <div className="flex min-h-[60vh] items-center justify-center p-6">
          <Card className="max-w-md p-8 text-center">
            <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-rose-500" />
            <h2 className="text-lg font-semibold text-ink-primary">Unexpected UI Error</h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Please reload the page to continue.
            </p>
            <Button
              className="mt-5"
              onClick={() => window.location.reload()}
            >
              Reload
            </Button>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
