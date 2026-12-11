import { forwardRef } from 'react';
import { cn } from '@/utils/cn.js';

const Input = forwardRef(({ className, type = 'text', error, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      'flex h-10 w-full rounded-xl border bg-surface-secondary px-3.5 py-2 text-sm text-ink-primary placeholder:text-ink-muted transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo/70 focus-visible:border-brand-indigo',
      'disabled:cursor-not-allowed disabled:opacity-50',
      error ? 'border-rose-500 focus-visible:ring-rose-500' : 'border-surface-border',
      className
    )}
    {...props}
  />
));

Input.displayName = 'Input';

export const Textarea = forwardRef(({ className, error, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[96px] w-full rounded-xl border bg-surface-secondary px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted transition-colors',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo/70 focus-visible:border-brand-indigo',
      'disabled:cursor-not-allowed disabled:opacity-50',
      error ? 'border-rose-500 focus-visible:ring-rose-500' : 'border-surface-border',
      className
    )}
    {...props}
  />
));

Textarea.displayName = 'Textarea';

export const Label = forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('text-sm font-medium text-ink-primary', className)}
    {...props}
  />
));

Label.displayName = 'Label';

export { Input };
export default Input;
