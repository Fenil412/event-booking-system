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

      {/* Deep-Space Far & Near Twinkling Starfields (Horizontal + Vertical Slow Drift) */}
      <div
        data-ui="universe-drift-axes"
        className={cn(
          'space-starfield-far universe-drift-x absolute -inset-12',
          isDashboard ? 'opacity-20 dark:opacity-50' : 'opacity-30 dark:opacity-80'
        )}
      />
      <div
        className={cn(
          'space-starfield-near universe-drift-y absolute -inset-12',
          isDashboard ? 'opacity-20 dark:opacity-60' : 'opacity-35 dark:opacity-90'
        )}
      />

      {/* 3D Z-Axis Inside->Outside Screen Star Warp Tunnel (3 Staggered Depth Planes) */}
      <div
        aria-hidden="true"
        data-ui="universe-3d-warp-tunnel"
        className={cn(
          'pointer-events-none absolute inset-0 overflow-hidden',
          isDashboard ? 'opacity-25 dark:opacity-55' : 'opacity-35 dark:opacity-90'
        )}
      >
        <div className="space-starfield-near universe-warp-plane universe-warp-1" />
        <div className="space-starfield-far universe-warp-plane universe-warp-2" />
        <div className="space-starfield-near universe-warp-plane universe-warp-3" />
      </div>

      {/* React Bits Constellation Lines + Galactic Cross-Axis Rays */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        data-ui="reactbits-constellation-grid"
        className={cn(
          'pointer-events-none absolute inset-0 h-full w-full',
          isDashboard ? 'opacity-15 dark:opacity-25' : 'opacity-25 dark:opacity-45'
        )}
      >
        <defs>
          <linearGradient id="constellation-axis-x" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="35%" stopColor="#6366F1" stopOpacity="0.4" />
            <stop offset="65%" stopColor="#22D3EE" stopOpacity="0.4" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
          <linearGradient id="constellation-axis-y" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="45%" stopColor="#7C3AED" stopOpacity="0.35" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <line x1="0" y1="260" x2="1440" y2="260" stroke="url(#constellation-axis-x)" strokeWidth="1" strokeDasharray="6 10" />
        <line x1="0" y1="640" x2="1440" y2="640" stroke="url(#constellation-axis-x)" strokeWidth="1" strokeDasharray="4 14" />
        <line x1="380" y1="0" x2="380" y2="900" stroke="url(#constellation-axis-y)" strokeWidth="1" strokeDasharray="6 12" />
        <line x1="1060" y1="0" x2="1060" y2="900" stroke="url(#constellation-axis-y)" strokeWidth="1" strokeDasharray="6 12" />
        <polyline
          points="160,180 380,260 640,140 980,260 1240,170"
          fill="none"
          stroke="#818CF8"
          strokeOpacity="0.32"
          strokeWidth="1"
        />
        <polyline
          points="220,720 460,640 760,760 1060,640 1310,730"
          fill="none"
          stroke="#22D3EE"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
      </svg>

      {/* Eldora UI 3D Perspective Slow-Motion Orbital Rings */}
      <div
        data-ui="eldora-orbital-universe"
        className={cn(
          'space-orbital-tilt pointer-events-none absolute left-1/2 top-[12%] h-[680px] w-[680px] -translate-x-1/2 sm:h-[860px] sm:w-[860px]',
          isDashboard ? 'opacity-25 dark:opacity-45' : 'opacity-40 dark:opacity-75'
        )}
      >
        <div className="space-orbit-spin-slow relative h-full w-full rounded-full border border-brand-indigo/25 shadow-[0_0_60px_rgba(99,102,241,0.12)]">
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-brand-cyan shadow-[0_0_16px_4px_rgba(34,211,238,0.85)]" />
          <span className="absolute bottom-[14%] right-[8%] h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_3px_rgba(167,139,250,0.85)]" />
        </div>
        <div className="space-orbit-spin-reverse absolute inset-[14%] rounded-full border border-dashed border-brand-cyan/25">
          <span className="absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-emerald-400 shadow-[0_0_14px_3px_rgba(52,211,153,0.8)]" />
        </div>
      </div>

      {/* Dual-Band Slow-Motion Cosmic Nebulae */}
      <div
        className="space-nebula-slow absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--aurora-1)', opacity: isDashboard ? 0.52 : 0.8 }}
      />

      <div
        className="space-nebula-slow absolute -right-28 top-[12%] h-[420px] w-[420px] rounded-full blur-3xl"
        style={{
          backgroundColor: 'var(--aurora-2)',
          opacity: isDashboard ? 0.45 : 0.72,
          animationDelay: '-8s',
        }}
      />

      <div
        className="space-nebula-slow absolute -bottom-32 left-[35%] h-[400px] w-[400px] rounded-full blur-3xl"
        style={{
          backgroundColor: 'var(--aurora-3)',
          opacity: isDashboard ? 0.4 : 0.65,
          animationDelay: '-14s',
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
