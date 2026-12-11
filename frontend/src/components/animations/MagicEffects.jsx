import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils/cn.js';

/** Magic UI inspired animated gradient text */
export function AnimatedGradientText({ children, className }) {
  return (
    <span
      className={cn(
        'bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet bg-clip-text text-transparent',
        className
      )}
    >
      {children}
    </span>
  );
}

/** Magic UI inspired shimmer CTA button */
export function ShimmerButton({ children, className, onClick, type = 'button', disabled }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'group relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-brand-indigo to-brand-violet px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:animate-shimmer"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

/** Aceternity UI inspired spotlight backdrop */
export function SpotlightBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-brand-indigo/20 blur-3xl dark:bg-brand-indigo/25" />
      <div className="absolute -right-24 top-12 h-80 w-80 rounded-full bg-brand-cyan/15 blur-3xl dark:bg-brand-cyan/20" />
      <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-brand-violet/15 blur-3xl" />
    </div>
  );
}

/** Magic UI inspired horizontal infinite marquee */
export function MarqueeStrip({ items = [], className }) {
  if (!items.length) return null;
  const doubled = [...items, ...items];

  return (
    <div className={cn('relative overflow-hidden py-3', className)}>
      <div className="flex w-max animate-marquee gap-4">
        {doubled.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="rounded-full border border-surface-border bg-surface-card px-4 py-1.5 text-xs font-medium text-ink-secondary shadow-sm"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

/** CSS 3D perspective card wrapper (Aceternity / 3D CSS effect) */
export function Card3D({ children, className }) {
  return (
    <div className={cn('perspective-card', className)}>
      <div className="perspective-card-inner h-full">{children}</div>
    </div>
  );
}

/** Motion Primitives / React Bits inspired reveal block */
export function RevealBlock({ children, delay = 0, className }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
