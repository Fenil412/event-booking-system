import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn.js';

/** 8bitcn-inspired selective retro accent badge for milestones & tags */
export function RetroPixelBadge({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border-2 border-brand-indigo/70 bg-brand-indigo/15 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-brand-indigo shadow-[2px_2px_0px_0px_rgba(99,102,241,0.5)] dark:text-indigo-300',
        className
      )}
    >
      {children}
    </span>
  );
}

/** Smooth UI-inspired animated segmented selector using Framer Motion layoutId */
export function SmoothSegmentedControl({
  options = [],
  value,
  onChange,
  layoutGroupId = 'smooth-seg',
  ariaLabel = 'Options',
  className,
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center rounded-xl border border-surface-border bg-surface-muted p-1',
        className
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
              active ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            {active ? (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-surface-card shadow-sm"
              />
            ) : null}
            {Icon ? <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" /> : null}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Glassy UI / DevUI-inspired frosted highlight bar */
export function GlassyCallout({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 shadow-sm',
        className
      )}
    >
      <div className="flex items-start gap-3">
        {Icon ? (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-indigo/15 text-brand-indigo">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        ) : null}
        <div>
          {title ? <p className="text-sm font-semibold text-ink-primary">{title}</p> : null}
          {description ? (
            <p className="mt-0.5 text-xs text-ink-secondary">{description}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Glassy UI: crystalline frosted surface container calibrated for Dark & Light themes */
export function GlassySurface({ children, className, accentTop = false, ...props }) {
  return (
    <div
      data-ui="glassy-surface"
      className={cn(
        'glassy-surface-premium relative overflow-hidden rounded-2xl border border-surface-border/80',
        className
      )}
      {...props}
    >
      {accentTop ? (
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet opacity-80"
        />
      ) : null}
      {children}
    </div>
  );
}

/** Kibo UI: live status pulse pill with optional trailing shortcut/badge */
export function KiboLiveTicker({ label, badge, tone = 'emerald', className }) {
  const dotColors = {
    emerald: 'bg-emerald-500',
    indigo: 'bg-brand-indigo',
    cyan: 'bg-brand-cyan',
  };

  return (
    <span
      data-ui="kibo-live-ticker"
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-surface-border bg-surface-card/85 px-3 py-1 text-xs font-medium text-ink-secondary shadow-sm backdrop-blur-md',
        className
      )}
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span
          className={cn(
            'absolute inline-flex h-full w-full animate-ping rounded-full opacity-70',
            dotColors[tone] || dotColors.emerald
          )}
        />
        <span
          className={cn(
            'relative inline-flex h-2 w-2 rounded-full',
            dotColors[tone] || dotColors.emerald
          )}
        />
      </span>
      <span className="text-ink-primary">{label}</span>
      {badge ? (
        <span className="rounded-md border border-surface-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-secondary">
          {badge}
        </span>
      ) : null}
    </span>
  );
}

/** Hero UI + Motion Primitives: spring-animated interactive filter pill rail */
export function HeroCategoryPills({
  items = [],
  value = '',
  onChange,
  layoutGroupId = 'hero-category-rail',
  className,
}) {
  return (
    <div
      role="tablist"
      aria-label="Quick category filter"
      data-ui="heroui-category-pills"
      className={cn(
        'flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-surface-border bg-surface-card/80 p-1.5 backdrop-blur-md',
        className
      )}
    >
      {items.map((item) => {
        const selected = value === item.value;
        return (
          <button
            key={item.value || 'all'}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.value)}
            className={cn(
              'relative shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
              selected ? 'text-white' : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            {selected ? (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-indigo to-brand-violet shadow-sm shadow-indigo-500/25"
              />
            ) : null}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Flowbite UI: connected step timeline card */
export function FlowbiteTimelineCard({ num, icon: Icon, title, description, isLast = false }) {
  return (
    <div
      data-ui="flowbite-timeline-card"
      className="group relative flex h-full flex-col rounded-2xl border border-surface-border bg-surface-card/85 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-indigo/45 hover:shadow-lg"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-indigo to-brand-violet font-mono text-xs font-bold text-white shadow-sm shadow-indigo-500/25">
          {num}
        </span>
        {!isLast ? (
          <span
            aria-hidden="true"
            className="hidden h-px flex-1 bg-gradient-to-r from-brand-indigo/50 via-brand-cyan/35 to-transparent lg:block"
          />
        ) : (
          <span className="flex-1" />
        )}
        {Icon ? (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-surface-secondary text-brand-indigo transition-transform duration-300 group-hover:scale-110">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      <h3 className="text-sm font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
        {title}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{description}</p>
    </div>
  );
}

/** Animate UI: spring-expanding FAQ/panel row with active glow accent */
export function AnimateAccordionRow({ question, answer, isOpen, onToggle }) {
  return (
    <div
      data-ui="animateui-accordion-row"
      className={cn(
        'overflow-hidden rounded-2xl border transition-all duration-300 backdrop-blur-md',
        isOpen
          ? 'border-brand-indigo/45 bg-surface-card shadow-md shadow-indigo-500/10'
          : 'border-surface-border bg-surface-card/80 hover:border-brand-indigo/25'
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-muted/40"
      >
        <span>{question}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-surface-border bg-surface-secondary',
            isOpen ? 'border-brand-indigo/40 text-brand-indigo' : 'text-ink-secondary'
          )}
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-surface-border/80 px-5 py-4 text-xs leading-relaxed text-ink-secondary">
              {answer}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** Eldora UI: 3-axis 360° rotating 3D miniature solar system centerpiece */
export function EldoraCosmicOrb({ title, subtitle, statLabel, statValue, className }) {
  return (
    <div
      data-ui="eldora-cosmic-orb"
      className={cn(
        'relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-surface-border/80 bg-surface-card/75 p-8 text-center backdrop-blur-xl',
        className
      )}
    >
      <div className="space-starfield-near pointer-events-none absolute inset-0 opacity-45 dark:opacity-80" />
      <div className="relative flex h-64 w-full max-w-[380px] items-center justify-center">
        <svg viewBox="0 0 340 340" className="pointer-events-none absolute inset-0 h-full w-full">
          {[
            { rx: 94, ry: 31, angleFrom: -72, angleTo: 288, spinDur: '20s', color: '#FB7185', planet: '#FDA4AF', dur: '10s', ccw: false },
            { rx: 112, ry: 37, angleFrom: -36, angleTo: -396, spinDur: '25s', color: '#20C9B5', planet: '#6EE7B7', dur: '14s', ccw: true },
            { rx: 128, ry: 42, angleFrom: 0, angleTo: 360, spinDur: '30s', color: '#E9BD76', planet: '#FDE68A', dur: '18s', ccw: false },
            { rx: 144, ry: 47, angleFrom: 36, angleTo: -324, spinDur: '35s', color: '#38BDF8', planet: '#7DD3FC', dur: '22s', ccw: true },
            { rx: 160, ry: 52, angleFrom: 72, angleTo: 432, spinDur: '40s', color: '#A78BFA', planet: '#C4B5FD', dur: '26s', ccw: false },
          ].map((r, idx) => (
            <g key={idx} transform={`rotate(${r.angleFrom} 170 170)`}>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from={`${r.angleFrom} 170 170`}
                to={`${r.angleTo} 170 170`}
                dur={r.spinDur}
                repeatCount="indefinite"
              />
              <ellipse
                cx="170"
                cy="170"
                rx={r.rx}
                ry={r.ry}
                fill="none"
                stroke={r.color}
                strokeOpacity="0.74"
                strokeWidth="2.4"
              />
              <circle cx="0" cy="0" r="6" fill={r.planet}>
                <animateMotion
                  dur={r.dur}
                  repeatCount="indefinite"
                  calcMode="linear"
                  path={`M ${170 - r.rx} 170 A ${r.rx} ${r.ry} 0 1 0 ${170 + r.rx} 170 A ${r.rx} ${r.ry} 0 1 0 ${170 - r.rx} 170 Z`}
                  keyPoints={r.ccw ? '1;0' : '0;1'}
                  keyTimes="0;1"
                />
              </circle>
            </g>
          ))}
        </svg>

        {/* Central Solar Core */}
        <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-brand-indigo via-brand-violet to-brand-cyan text-white shadow-2xl shadow-indigo-500/45">
          <span className="text-lg font-extrabold leading-none">{statValue}</span>
          {statLabel ? (
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-widest text-indigo-100">
              {statLabel}
            </span>
          ) : null}
        </div>
      </div>
      {title ? <h3 className="relative z-10 mt-3 text-base font-bold text-ink-primary">{title}</h3> : null}
      {subtitle ? (
        <p className="relative z-10 mt-1 max-w-xs text-xs text-ink-secondary">{subtitle}</p>
      ) : null}
    </div>
  );
}

/** Float UI: floating cosmic highlight callout bar with dual action dock */
export function FloatCosmicBanner({ badge, title, description, primaryAction, secondaryAction, className }) {
  return (
    <div
      data-ui="floatui-cosmic-banner"
      className={cn(
        'glassy-surface-premium hover-cosmic-lift relative overflow-hidden rounded-3xl border border-brand-indigo/30 p-6 sm:p-8',
        className
      )}
    >
      <div className="space-starfield-far pointer-events-none absolute inset-0 opacity-30 dark:opacity-65" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gradient-to-br from-brand-indigo/25 via-brand-cyan/20 to-transparent blur-3xl"
      />
      <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          {badge ? (
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/30 bg-brand-cyan/10 px-3 py-1 text-[11px] font-semibold text-brand-cyan">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {badge}
            </span>
          ) : null}
          <h3 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">{title}</h3>
          {description ? (
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{description}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-3">{primaryAction}{secondaryAction}</div>
      </div>
    </div>
  );
}

/** Meraki UI: sleek split feature tile with animated icon medallion & directional slide */
export function MerakiFeatureSplitCard({ icon: Icon, title, description, to, ctaLabel = 'Explore', className }) {
  const inner = (
    <div
      data-ui="merakiui-feature-card"
      className={cn(
        'glassy-surface-premium hover-cosmic-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-surface-border/80 p-6',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-indigo/10 via-transparent to-brand-cyan/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div className="relative z-10">
        {Icon ? (
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-indigo/25 bg-brand-indigo/15 text-brand-indigo shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:rotate-3">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
        <h3 className="text-base font-semibold text-ink-primary transition-colors group-hover:text-brand-indigo">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>
      {to ? (
        <div className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-indigo">
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </div>
      ) : null}
    </div>
  );

  if (to) {
    return (
      <Link to={to} data-cursor="card" className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}

/** Jolly UI: accessible focus-halo cosmic pill button */
export function JollyAccessibleChip({ active = false, children, onClick, className }) {
  return (
    <button
      type="button"
      data-ui="jollyui-chip"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-300 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
        active
          ? 'border-brand-indigo bg-gradient-to-r from-brand-indigo to-brand-violet text-white shadow-md shadow-indigo-500/25'
          : 'border-surface-border bg-surface-card/80 text-ink-secondary hover:border-brand-indigo/45 hover:text-ink-primary',
        className
      )}
    >
      {children}
    </button>
  );
}

/** 21st.dev: interactive Bento tile with slow-motion twinkling stardust overlay */
export function TwentyFirstCosmicCard({ children, className, to }) {
  const card = (
    <div
      data-ui="21st-cosmic-bento"
      className={cn(
        'glassy-surface-premium hover-cosmic-lift group relative h-full overflow-hidden rounded-3xl border border-surface-border/80 p-6',
        className
      )}
    >
      <div className="space-starfield-near pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-65" />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} data-cursor="card" className="block h-full">
        {card}
      </Link>
    );
  }
  return card;
}

/** 8bitcn: stepped pixel-border cosmic milestone tag */
export function EightBitStarChip({ children, className }) {
  return (
    <span
      data-ui="8bitcn-star-chip"
      className={cn(
        'inline-flex items-center gap-1.5 border-2 border-brand-cyan/70 bg-brand-cyan/10 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-brand-cyan shadow-[2px_2px_0px_0px_rgba(34,211,238,0.45)]',
        className
      )}
    >
      <span className="inline-block h-1.5 w-1.5 animate-pulse bg-brand-cyan" aria-hidden="true" />
      {children}
    </span>
  );
}

/** Lightswind: flowing slow-motion conic halo card with 3D pop layer */
export function LightswindOrbitalCard({ children, className }) {
  return (
    <div
      data-ui="lightswind-orbital-card"
      className={cn('card-3d-layered group relative overflow-hidden rounded-3xl p-[1.5px]', className)}
    >
      <div
        aria-hidden="true"
        className="lightswind-conic-glow pointer-events-none absolute left-1/2 top-1/2 h-[220%] w-[220%] opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, #6366f1 80deg, #22d3ee 155deg, #10b981 225deg, transparent 310deg)',
        }}
      />
      <div className="glassy-surface-premium relative z-10 h-full rounded-[calc(1.5rem-1.5px)] p-6">
        {children}
      </div>
    </div>
  );
}

/** Flyon UI: sleek responsive cosmic telemetry deck */
export function FlyonGradientStatDeck({ items = [], className }) {
  return (
    <div
      data-ui="flyonui-stat-deck"
      className={cn(
        'grid grid-cols-1 gap-3 sm:grid-cols-3',
        className
      )}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="hover-cosmic-lift relative overflow-hidden rounded-2xl border border-surface-border/80 bg-surface-card/85 px-4 py-3 backdrop-blur-md"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-indigo via-brand-cyan to-emerald-400 opacity-75"
          />
          <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
            {item.label}
          </p>
          <p className="mt-1 text-lg font-extrabold tracking-tight text-ink-primary">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}

/** DaisyUI: clean cosmic status pill powered by DaisyUI badge utilities */
export function DaisyCosmicBadge({ children, className }) {
  return (
    <span
      data-ui="daisyui-cosmic-badge"
      className={cn(
        'badge badge-sm h-auto gap-1.5 rounded-full border border-brand-indigo/35 bg-brand-indigo/12 px-2.5 py-1 text-[11px] font-semibold text-brand-indigo dark:text-indigo-200',
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan" aria-hidden="true" />
      {children}
    </span>
  );
}

/** Coss UI: clean minimalist keyboard-shortcut quick command trigger bar */
export function CossCommandDock({ label = 'Quick Jump', shortcut = 'Ctrl+K', onClick, className }) {
  return (
    <button
      type="button"
      data-ui="cossui-command-dock"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-xl border border-surface-border bg-surface-card/90 px-3 py-1.5 text-xs font-medium text-ink-secondary shadow-sm backdrop-blur-md transition-all duration-300 hover:border-brand-indigo/50 hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
        className
      )}
    >
      <span>{label}</span>
      <kbd className="rounded border border-surface-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink-primary">
        {shortcut}
      </kbd>
    </button>
  );
}

/** Fancy Components: continuous 360° holographic conic border badge */
export function FancyHoloBorderPill({ children, className }) {
  return (
    <span
      data-ui="fancyui-holo-badge"
      className={cn('relative inline-flex overflow-hidden rounded-full p-[1.5px]', className)}
    >
      <span
        aria-hidden="true"
        className="lightswind-conic-glow pointer-events-none absolute left-1/2 top-1/2 h-[320%] w-[320%]"
        style={{
          background:
            'conic-gradient(from 0deg, #6366f1, #22d3ee, #10b981, #7c3aed, #6366f1)',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-surface-card/95 px-3 py-1 text-[11px] font-bold text-ink-primary backdrop-blur-md">
        {children}
      </span>
    </span>
  );
}

/** Smooth UI: spring layoutId orbital tabs with spinning mini-ring active beacon */
export function SmoothOrbitalTabs({ items = [], value, onChange, className }) {
  return (
    <div
      role="tablist"
      aria-label="Universe modes"
      data-ui="smoothui-orbital-tabs"
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-2xl border border-surface-border bg-surface-card/85 p-1 backdrop-blur-md',
        className
      )}
    >
      {items.map((item) => {
        const active = value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'relative inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]',
              active ? 'text-white' : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            {active ? (
              <motion.span
                layoutId="smooth-orbital-tab-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-indigo via-brand-violet to-brand-cyan shadow-md shadow-indigo-500/25"
              />
            ) : null}
            <span
              aria-hidden="true"
              className={cn(
                'relative z-10 h-2 w-2 rounded-full border',
                active
                  ? 'space-orbit-spin-slow border-white/80 bg-cyan-200'
                  : 'border-brand-indigo/40 bg-brand-indigo/20'
              )}
            />
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Beautiful UI: double-layered cosmic nebula glass showcase container */
export function BeautifulNebulaPanel({ children, className }) {
  return (
    <div
      data-ui="beautifului-nebula-panel"
      className={cn(
        'glassy-surface-premium hover-cosmic-lift relative overflow-hidden rounded-3xl border border-brand-indigo/30 p-6 sm:p-8',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="space-nebula-slow pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-brand-indigo/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="space-nebula-slow pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-brand-cyan/20 blur-3xl"
        style={{ animationDelay: '-10s' }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
