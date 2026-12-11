import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { forwardRef } from 'react';
import { cn } from '@/utils/cn.js';

export const Avatar = forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full border border-surface-border',
      className
    )}
    {...props}
  />
));
Avatar.displayName = 'Avatar';

export const AvatarFallback = forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      'flex h-full w-full items-center justify-center rounded-full bg-brand-indigo/15 text-xs font-bold text-brand-indigo',
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = 'AvatarFallback';

export default Avatar;
