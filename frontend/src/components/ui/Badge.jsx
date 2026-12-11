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
        cyan:
          'border-brand-cyan/35 bg-brand-cyan/10 text-cyan-700 dark:text-cyan-300',
        success:
          'border-emerald-500/30 bg-[var(--success-bg)] text-[var(--success)]',
        warning:
          'border-amber-500/30 bg-[var(--warning-bg)] text-[var(--warning)]',
        error:
          'border-rose-500/30 bg-[var(--error-bg)] text-[var(--error)]',
        info:
          'border-sky-500/30 bg-[var(--info-bg)] text-[var(--info)]',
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
