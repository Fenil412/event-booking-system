import { PrismaticAura } from '@/components/animations/MagicEffects.jsx';
import { cn } from '@/utils/cn.js';

const METEOR_SPECS = [
  { top: '8%', left: '78%', width: 92, duration: '7.5s', delay: '0s' },
  { top: '18%', left: '54%', width: 76, duration: '9.2s', delay: '2.4s' },
  { top: '26%', left: '88%', width: 108, duration: '8.4s', delay: '4.1s' },
  { top: '46%', left: '66%', width: 82, duration: '10.1s', delay: '1.3s' },
  { top: '62%', left: '84%', width: 96, duration: '8.8s', delay: '5.5s' },
];

/**
 * Site-wide dual-theme atmospheric backdrop combining:
 * - Aceternity UI Cosmic Meteor Streaks + Architectural Horizon Grid + Light Beams
 * - React Bits Luminous Violet -> Electric Blue -> Emerald-Cyan Prismatic Plume
 * - Subtle Aurora Nebulae + Surface Noise Grain
 */
export function PageAmbientBackground({ variant = 'public', className }) {
  const isDashboard = variant === 'dashboard';
  const meteors = isDashboard ? METEOR_SPECS.slice(0, 3) : METEOR_SPECS;

  return (
    <div
      aria-hidden="true"
      data-ui="aceternity-global-backdrop"
      className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden', className)}
    >
      {/* Architectural Grid + Radial Spotlight Mask */}
      <div
        className={cn(
          'bg-grid-pattern absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_34%,transparent_86%)]',
          isDashboard ? 'opacity-45' : 'opacity-70'
        )}
      />

      {/* Aceternity Horizon Top Glow Ribbon */}
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-indigo/60 to-transparent',
          isDashboard ? 'opacity-45' : 'opacity-85'
        )}
      />
      <div
        className={cn(
          'absolute left-1/2 top-[-140px] h-[280px] w-[72%] -translate-x-1/2 rounded-full blur-3xl',
          isDashboard ? 'opacity-25' : 'opacity-45'
        )}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.34), rgba(34, 211, 238, 0.16) 55%, transparent 80%)',
        }}
      />

      {/* Subtle Noise Grain Texture */}
      <div className="bg-noise-subtle absolute inset-0 opacity-45" />

      {/* React Bits Luminous Violet -> Blue -> Emerald Prismatic Light Plume */}
      <PrismaticAura
        variant="ambient"
        className={isDashboard ? 'opacity-25 dark:opacity-40' : undefined}
      />

      {/* Aceternity Cosmic Meteor Streaks */}
      <div className={cn('hidden sm:block', isDashboard ? 'opacity-35 dark:opacity-55' : 'opacity-55 dark:opacity-85')}>
        {meteors.map((m, idx) => (
          <span
            key={idx}
            className="aceternity-meteor"
            style={{
              top: m.top,
              left: m.left,
              width: `${m.width}px`,
              animationDuration: m.duration,
              animationDelay: m.delay,
            }}
          />
        ))}
      </div>

      {/* Dual-Band Aurora Orbs */}
      <div
        className="animate-aurora absolute -left-32 -top-32 h-[440px] w-[440px] rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--aurora-1)', opacity: isDashboard ? 0.55 : 0.78 }}
      />

      <div
        className="animate-aurora absolute -right-28 top-[12%] h-[380px] w-[380px] rounded-full blur-3xl"
        style={{
          backgroundColor: 'var(--aurora-2)',
          opacity: isDashboard ? 0.48 : 0.72,
          animationDelay: '-5s',
        }}
      />

      <div
        className="animate-aurora absolute -bottom-32 left-[35%] h-[360px] w-[360px] rounded-full blur-3xl"
        style={{
          backgroundColor: 'var(--aurora-3)',
          opacity: isDashboard ? 0.42 : 0.65,
          animationDelay: '-9s',
        }}
      />

      {/* Sweeping Spotlight Beams */}
      <div
        className="animate-beam absolute left-[20%] top-[-25%] hidden h-[150%] w-28 opacity-25 blur-3xl sm:block"
        style={{
          background:
            'linear-gradient(180deg, transparent, rgba(99, 102, 241, 0.22), rgba(34, 211, 238, 0.16), transparent)',
        }}
      />
      <div
        className="animate-beam absolute right-[18%] top-[-30%] hidden h-[155%] w-24 opacity-20 blur-3xl lg:block"
        style={{
          animationDelay: '-6s',
          background:
            'linear-gradient(180deg, transparent, rgba(124, 58, 237, 0.2), rgba(16, 185, 129, 0.16), transparent)',
        }}
      />
    </div>
  );
}

export default PageAmbientBackground;
