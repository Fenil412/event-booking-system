import { motion, useReducedMotion } from 'framer-motion';
import { useId, useRef } from 'react';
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

/** CSS 3D perspective card wrapper with slow-motion cursor tilt (21st.dev / 3D CSS) */
export function Card3D({ children, className }) {
  const cardRef = useRef(null);
  const reduced = useReducedMotion();

  const handleMove = (e) => {
    if (reduced) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const y = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    el.style.transform = `perspective(1100px) rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 6.5).toFixed(2)}deg) translateY(-4px)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (el) el.style.transform = '';
  };

  return (
    <div
      className={cn('perspective-card h-full', className)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div
        ref={cardRef}
        className="perspective-card-inner h-full transition-transform duration-500 ease-out will-change-transform"
      >
        {children}
      </div>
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

/**
 * React Bits inspired luminous Violet -> Electric Blue -> Emerald-Cyan prismatic plume.
 * Matches flowing dark-canvas iridescent light arcs while staying theme-calibrated in Light mode.
 */
export function PrismaticAura({ variant = 'hero', className }) {
  const uid = useId().replace(/:/g, '');
  const arcGradId = `prismatic-arc-${uid}`;
  const rimGradId = `prismatic-rim-${uid}`;
  const glowGradId = `prismatic-glow-${uid}`;

  const variantClasses = {
    ambient: 'right-[-10%] top-[6%] h-[560px] w-[560px] opacity-35 dark:opacity-55',
    hero: 'right-[-4%] top-[-6%] h-[540px] w-[540px] opacity-45 dark:opacity-85 sm:h-[620px] sm:w-[620px]',
    card: '-right-16 -top-14 h-56 w-56 opacity-0 transition-opacity duration-500 group-hover:opacity-75 dark:opacity-45 dark:group-hover:opacity-90',
  };

  return (
    <div
      aria-hidden="true"
      data-ui="reactbits-prismatic-aura"
      className={cn(
        'pointer-events-none absolute select-none overflow-visible',
        variantClasses[variant] || variantClasses.hero,
        className
      )}
    >
      <div className="animate-plume-drift relative h-full w-full">
        {/* Soft multi-band radial silk glow */}
        <div
          className="absolute inset-[10%] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 68% 30%, rgba(139, 92, 246, 0.56), rgba(59, 130, 246, 0.38) 44%, rgba(16, 185, 129, 0.32) 74%, transparent 92%)',
          }}
        />
        <div
          className="absolute bottom-[6%] left-[22%] h-[42%] w-[46%] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(6, 182, 212, 0.45), rgba(16, 185, 129, 0.3) 55%, transparent 80%)',
          }}
        />

        {/* Crisp luminous crescent wave ridge */}
        <svg viewBox="0 0 400 480" fill="none" className="relative h-full w-full">
          <defs>
            <linearGradient id={arcGradId} x1="40%" y1="12%" x2="55%" y2="92%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.92" />
              <stop offset="48%" stopColor="#3B82F6" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id={rimGradId} x1="45%" y1="15%" x2="52%" y2="88%">
              <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.95" />
              <stop offset="42%" stopColor="#60A5FA" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.78" />
            </linearGradient>
            <radialGradient id={glowGradId} cx="64%" cy="38%" r="58%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.52" />
              <stop offset="52%" stopColor="#2563EB" stopOpacity="0.34" />
              <stop offset="88%" stopColor="#06B6D4" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path
            d="M 88 128 C 215 78, 338 140, 312 248 C 292 332, 210 388, 178 442 C 138 398, 224 316, 232 232 C 238 172, 165 144, 88 128 Z"
            fill={`url(#${glowGradId})`}
          />
          <path
            d="M 148 112 C 266 96, 336 168, 294 268 C 266 334, 218 378, 184 430"
            stroke={`url(#${arcGradId})`}
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.48"
          />
          <path
            d="M 188 114 C 282 114, 332 178, 292 268 C 264 330, 222 374, 194 416"
            stroke={`url(#${rimGradId})`}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

/** Magic UI animated conic BorderBeam tracing card edges on hover or persistently */
export function MagicBorderBeam({ activeOnHover = true, className }) {
  return (
    <span
      aria-hidden="true"
      data-ui="magicui-border-beam"
      className={cn(
        'magic-border-beam z-20 transition-opacity duration-500',
        activeOnHover ? 'opacity-25 group-hover:opacity-100' : 'opacity-80',
        className
      )}
    >
      <span className="magic-border-beam-ring" />
    </span>
  );
}

/**
 * React Bits interactive mouse-tracking spotlight + Magic UI BorderBeam container.
 * Uses direct DOM CSS variables so pointer movement never triggers React re-renders.
 */
export function SpotlightCardShell({
  children,
  className,
  enableBorderBeam = true,
  enablePlume = true,
  onMouseMove,
  ...props
}) {
  const shellRef = useRef(null);

  const handlePointerMove = (e) => {
    const el = shellRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
      const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
      el.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
      el.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={shellRef}
      onMouseMove={handlePointerMove}
      data-ui="reactbits-spotlight-shell"
      className={cn('group relative overflow-hidden rounded-2xl', className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className="reactbits-spotlight-layer pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {enablePlume ? <PrismaticAura variant="card" /> : null}
      {enableBorderBeam ? <MagicBorderBeam activeOnHover /> : null}
      {children}
    </div>
  );
}

/** Watermelon UI inspired frosted telemetry capsule pill */
export function WatermelonGlassPill({ children, tone = 'neutral', className }) {
  const toneClasses = {
    neutral: 'border-white/15 text-white',
    indigo: 'border-violet-400/35 text-violet-100',
    emerald: 'border-emerald-400/35 text-emerald-100',
    amber: 'border-amber-400/35 text-amber-100',
    rose: 'border-rose-400/35 text-rose-100',
  };

  return (
    <span
      data-ui="watermelon-glass-pill"
      className={cn(
        'watermelon-glass-pill inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight transition-transform duration-300 group-hover:translate-y-[-1px]',
        toneClasses[tone] || toneClasses.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
