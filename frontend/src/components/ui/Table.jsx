import { cn } from '@/utils/cn.js';

export function TableWrapper({ className, ...props }) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto rounded-2xl border border-surface-border bg-surface-card',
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
      className={cn('border-b border-surface-border bg-surface-muted/60 text-xs uppercase tracking-wider text-ink-secondary', className)}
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
      className={cn('transition-colors hover:bg-surface-muted/40', className)}
      {...props}
    />
  );
}

export function TableHeaderCell({ className, ...props }) {
  return <th className={cn('px-4 py-3.5 font-semibold', className)} {...props} />;
}

export function TableCell({ className, ...props }) {
  return <td className={cn('px-4 py-3.5 text-ink-primary align-middle', className)} {...props} />;
}
