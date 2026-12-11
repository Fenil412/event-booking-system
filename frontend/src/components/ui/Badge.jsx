import { cva } from 'class-variance-authority';
import { cn } from '@/utils/cn.js';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-surface-border bg-surface-muted text-ink-secondary',
        indigo:
          'border-brand-indigo/30 bg-brand-indigo/10 text-brand-indigo dark:text-indigo-300',
        success:
          'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        warning:
          'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
        error:
          'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
        info:
          'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export default Badge;
