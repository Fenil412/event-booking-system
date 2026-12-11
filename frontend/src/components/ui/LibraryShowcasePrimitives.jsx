import { motion } from 'framer-motion';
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
