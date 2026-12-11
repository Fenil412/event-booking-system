import { cva } from 'class-variance-authority';
import { forwardRef } from 'react';
import { cn } from '@/utils/cn.js';

const cardVariants = cva('rounded-2xl transition-all duration-200', {
  variants: {
    variant: {
      default: 'card-surface',
      elevated: 'surface-elevated',
      glass: 'glass-panel',
      flat: 'bg-surface-secondary border border-surface-border',
      interactive:
        'card-surface moving-border-glow hover:border-brand-indigo/40 hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export const Card = forwardRef(({ className, variant, ...props }, ref) => (
  <div ref={ref} className={cn(cardVariants({ variant }), className)} {...props} />
));
Card.displayName = 'Card';

export const CardHeader = forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
));
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('text-lg font-semibold leading-tight tracking-tight text-ink-primary', className)}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('text-sm text-ink-secondary', className)} {...props} />
));
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
));
CardContent.displayName = 'CardContent';

export default Card;
