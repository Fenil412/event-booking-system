import { forwardRef } from 'react';
import { cn } from '@/utils/cn.js';

const BASE_CONTROL_CLASSES =
  'flex h-10 w-full rounded-xl border bg-surface-secondary px-3.5 py-2 text-sm text-ink-primary placeholder:text-ink-muted transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:border-brand-indigo disabled:cursor-not-allowed disabled:opacity-50';

const Input = forwardRef(({ className, type = 'text', error, ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      BASE_CONTROL_CLASSES,
      error ? 'border-rose-500 focus-visible:ring-rose-500/60' : 'border-surface-border',
      className
    )}
    {...props}
  />
));

Input.displayName = 'Input';

export const SelectInput = forwardRef(({ className, error, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      BASE_CONTROL_CLASSES,
      'px-3 cursor-pointer',
      error ? 'border-rose-500 focus-visible:ring-rose-500/60' : 'border-surface-border',
      className
    )}
    {...props}
  >
    {children}
  </select>
));

SelectInput.displayName = 'SelectInput';

export const Textarea = forwardRef(({ className, error, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[96px] w-full rounded-xl border bg-surface-secondary px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted transition-all duration-200',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:border-brand-indigo',
      'disabled:cursor-not-allowed disabled:opacity-50',
      error ? 'border-rose-500 focus-visible:ring-rose-500/60' : 'border-surface-border',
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
