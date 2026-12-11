import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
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
export function ShimmerButton({ children, className, onClick, type = 'button', disabled, ...props }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'group relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-brand-indigo to-brand-violet px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50',
        className
      )}
      {...props}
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

/** Clickable category pill strip (static by default; seamless right-to-left hover/focus-pausable marquee when animated) */
export function MarqueeStrip({ items = [], className, animated = false }) {
  if (!items.length) return null;

  const normalized = items.map((item) =>
    typeof item === 'string' ? { label: item, to: null } : item
  );

  const renderPill = (item, idx, isClone = false) => {
    const Icon = item.icon;
    const pillClass = cn(
      'inline-flex shrink-0 items-center gap-2 rounded-full border border-surface-border bg-surface-card px-4 py-1.5 text-xs font-medium text-ink-secondary shadow-sm transition-all duration-200',
      item.to &&
        'cursor-pointer hover:-translate-y-0.5 hover:border-brand-indigo/60 hover:bg-brand-indigo/10 hover:text-brand-indigo hover:shadow-md hover:shadow-indigo-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]'
    );

    if (item.to) {
      return (
        <Link
          key={`${item.label}-${idx}-${isClone ? 'clone' : 'main'}`}
          to={item.to}
          tabIndex={isClone ? -1 : undefined}
          aria-hidden={isClone ? 'true' : undefined}
          data-cursor="link"
          className={pillClass}
        >
          {Icon ? <Icon className="h-3.5 w-3.5 text-brand-indigo" aria-hidden="true" /> : null}
          <span>{item.label}</span>
        </Link>
      );
    }

    return (
      <div
        key={`${item.label}-${idx}-${isClone ? 'clone' : 'main'}`}
        aria-hidden={isClone ? 'true' : undefined}
        className={pillClass}
      >
        {Icon ? <Icon className="h-3.5 w-3.5 text-brand-indigo" aria-hidden="true" /> : null}
        <span>{item.label}</span>
      </div>
    );
  };

  if (!animated) {
    return (
      <nav aria-label="Quick category filter" className={cn('py-3', className)}>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {normalized.map((item, idx) => renderPill(item, idx, false))}
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Quick category filter"
      className={cn(
        'group relative overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]',
        className
      )}
    >
      {/* Native HTML marquee tag for smooth continuous right-to-left scrolling */}
      <marquee
        behavior="scroll"
        direction="left"
        scrollamount="5"
        loop="-1"
        onMouseEnter={(e) => e.currentTarget.stop?.()}
        onMouseLeave={(e) => e.currentTarget.start?.()}
        onFocus={(e) => e.currentTarget.stop?.()}
        onBlur={(e) => e.currentTarget.start?.()}
        className="block w-full align-middle"
      >
        <div className="inline-flex items-center gap-3.5 py-0.5 pr-6">
          {normalized.map((item, idx) => renderPill(item, idx, false))}
          {normalized.map((item, idx) => renderPill(item, idx, true))}
        </div>
      </marquee>
    </nav>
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

/** Scroll-triggered staggered reveal respecting prefers-reduced-motion */
export function ScrollReveal({ children, delay = 0, y = 18, className }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
