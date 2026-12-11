import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/utils/cn.js';

export function TableWrapper({ className, ...props }) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto rounded-2xl border border-surface-border bg-surface-card shadow-sm',
        className
      )}
      {...props}
    />
  );
}

export function Table({ className, ...props }) {
  return <table className={cn('w-full border-collapse text-left text-sm', className)} {...props} />;
}

export function TableHead({ className, ...props }) {
  return (
    <thead
      className={cn(
        'border-b border-surface-border bg-surface-muted/60 text-xs uppercase tracking-wider text-ink-secondary',
        className
      )}
      {...props}
    />
  );
}

export function TableBody({ className, ...props }) {
  return <tbody className={cn('divide-y divide-surface-border', className)} {...props} />;
}

export function TableRow({ className, ...props }) {
  return (
    <tr
      className={cn('transition-colors hover:bg-surface-muted/45', className)}
      {...props}
    />
  );
}

export function TableHeaderCell({ className, ...props }) {
  return <th className={cn('px-4 py-3.5 font-semibold', className)} {...props} />;
}

/** Kibo UI / DevUI-inspired sortable header button cell */
export function SortableHeaderCell({
  children,
  active = false,
  direction = 'asc',
  onSort,
  className,
}) {
  const SortIcon = !active ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown;
  return (
    <th
      aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('px-4 py-3.5 font-semibold', className)}
    >
      <button
        type="button"
        onClick={onSort}
        className="inline-flex items-center gap-1.5 rounded-md text-left uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
      >
        <span>{children}</span>
        <SortIcon
          className={cn('h-3.5 w-3.5', active ? 'text-brand-indigo' : 'opacity-60')}
          aria-hidden="true"
        />
      </button>
    </th>
  );
}

export function TableCell({ className, ...props }) {
  return <td className={cn('px-4 py-3.5 align-middle text-ink-primary', className)} {...props} />;
}
