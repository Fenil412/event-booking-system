import { cn } from '@/utils/cn.js';

/**
 * Unified atmospheric dual-theme backdrop for all public, dashboard, and admin pages.
 * Combines subtle dot-grid geometry, floating aurora nebulae, diagonal light beams,
 * and surface grain without hurting card/table contrast in Light or Dark themes.
 */
export function PageAmbientBackground({ variant = 'public', className }) {
  const isDashboard = variant === 'dashboard';

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden', className)}
    >
      {/* Architectural Grid + Radial Fade */}
      <div
        className={cn(
          'bg-grid-pattern absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_85%)]',
          isDashboard ? 'opacity-50' : 'opacity-70'
        )}
      />

      {/* Subtle Noise Grain Texture */}
      <div className="bg-noise-subtle absolute inset-0 opacity-45" />

      {/* Top-Left Electric Indigo Aurora Orb */}
      <div
        className="animate-aurora absolute -left-32 -top-32 h-[440px] w-[440px] rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--aurora-1)', opacity: isDashboard ? 0.55 : 0.78 }}
      />

      {/* Top-Right Soft Cyan Aurora Orb */}
      <div
        className="animate-aurora absolute -right-28 top-[12%] h-[380px] w-[380px] rounded-full blur-3xl"
        style={{
          backgroundColor: 'var(--aurora-2)',
          opacity: isDashboard ? 0.48 : 0.72,
          animationDelay: '-5s',
        }}
      />

      {/* Bottom Violet Nebula Orb */}
      <div
        className="animate-aurora absolute -bottom-32 left-[35%] h-[360px] w-[360px] rounded-full blur-3xl"
        style={{
          backgroundColor: 'var(--aurora-3)',
          opacity: isDashboard ? 0.42 : 0.65,
          animationDelay: '-9s',
        }}
      />

      {/* Subtle Sweeping Spotlight Beam */}
      <div
        className="animate-beam absolute left-[20%] top-[-25%] hidden h-[150%] w-28 opacity-25 blur-3xl sm:block"
        style={{
          background:
            'linear-gradient(180deg, transparent, rgba(99, 102, 241, 0.22), rgba(34, 211, 238, 0.16), transparent)',
        }}
      />
    </div>
  );
}

export default PageAmbientBackground;
