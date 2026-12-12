import { useEffect, useRef, useState } from 'react';
import { PrismaticAura } from '@/components/animations/MagicEffects.jsx';
import { cn } from '@/utils/cn.js';

const DEG_TO_RAD = Math.PI / 180;

const LAPTOP_FIT_RINGS = [
  {
    id: 'ring-1',
    dataUi: 'gyro-ring-z-out',
    rxNorm: 0.54,
    ryNorm: 0.21,
    angleFrom: -72,
    ringDegPerSec: 360 / 26, // CW
    planetRadPerSec: (Math.PI * 2) / 14,
    stroke: 'url(#triEllipseRose)',
    glow: '#FB7185',
    planetFill: 'url(#planetRose3D)',
    planetAura: '#FB7185',
    planetColor2: '#FDA4AF',
    dash: '130 85',
    dashOffsetPerSec: -42,
  },
  {
    id: 'ring-2',
    dataUi: 'gyro-ring-horizontal',
    rxNorm: 0.65,
    ryNorm: 0.25,
    angleFrom: -36,
    ringDegPerSec: -(360 / 32), // CCW
    planetRadPerSec: -((Math.PI * 2) / 18),
    stroke: 'url(#triEllipseTeal)',
    glow: '#20C9B5',
    planetFill: 'url(#planetTeal3D)',
    planetAura: '#20C9B5',
    planetColor2: '#6EE7B7',
    dash: '150 95',
    dashOffsetPerSec: 46,
  },
  {
    id: 'ring-3',
    dataUi: 'gyro-ring-vertical',
    rxNorm: 0.76,
    ryNorm: 0.29,
    angleFrom: 0,
    ringDegPerSec: 360 / 38, // CW
    planetRadPerSec: (Math.PI * 2) / 22,
    stroke: 'url(#triEllipseGold)',
    glow: '#E9BD76',
    planetFill: 'url(#planetGold3D)',
    planetAura: '#E9BD76',
    planetColor2: '#FDE68A',
    dash: '165 95',
    dashOffsetPerSec: -48,
  },
  {
    id: 'ring-4',
    dataUi: 'gyro-ring-emerald',
    rxNorm: 0.87,
    ryNorm: 0.33,
    angleFrom: 36,
    ringDegPerSec: -(360 / 44), // CCW
    planetRadPerSec: -((Math.PI * 2) / 26),
    stroke: 'url(#triEllipseCyan)',
    glow: '#38BDF8',
    planetFill: 'url(#planetCyan3D)',
    planetAura: '#38BDF8',
    planetColor2: '#7DD3FC',
    dash: '180 100',
    dashOffsetPerSec: 50,
  },
  {
    id: 'ring-5',
    dataUi: 'gyro-ring-violet',
    rxNorm: 0.985,
    ryNorm: 0.37,
    angleFrom: 72,
    ringDegPerSec: 360 / 50, // CW
    planetRadPerSec: (Math.PI * 2) / 30,
    stroke: 'url(#triEllipseViolet)',
    glow: '#A78BFA',
    planetFill: 'url(#planetViolet3D)',
    planetAura: '#A78BFA',
    planetColor2: '#C4B5FD',
    dash: '195 105',
    dashOffsetPerSec: -52,
  },
];

function ScreenFitOrbitalStage() {
  const hostRef = useRef(null);
  const ringRotRefs = useRef([]);
  const pulseRefs = useRef([]);
  const planetRefs = useRef([]);
  const moonRefs = useRef([]);
  const elapsedRef = useRef(0);
  const [box, setBox] = useState({ width: 1366, height: 692 });

  const cx = box.width / 2;
  const cy = box.height / 2;
  const halfW = Math.max(box.width / 2 - 20, 120);
  const halfH = Math.max(box.height / 2 - 20, 120);
  const sx = halfW / 500;
  const sy = halfH / 500;

  const dimsRef = useRef({ cx, cy, halfW, halfH });
  dimsRef.current = { cx, cy, halfW, halfH };

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setBox((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };

    measure();
    window.addEventListener('resize', measure);
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }
    return () => {
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = null;

    const applyPositions = (t) => {
      const { cx: curCx, cy: curCy, halfW: curHalfW, halfH: curHalfH } = dimsRef.current;
      LAPTOP_FIT_RINGS.forEach((ring, idx) => {
        const angleDeg = ring.angleFrom + t * ring.ringDegPerSec;
        const alphaRad = angleDeg * DEG_TO_RAD;
        const cosA = Math.cos(alphaRad);
        const sinA = Math.sin(alphaRad);

        const ringGroup = ringRotRefs.current[idx];
        if (ringGroup) {
          ringGroup.setAttribute('transform', `rotate(${angleDeg.toFixed(2)})`);
        }

        const pulseEl = pulseRefs.current[idx];
        if (pulseEl) {
          pulseEl.setAttribute('stroke-dashoffset', (t * ring.dashOffsetPerSec).toFixed(1));
        }

        const theta1 = t * ring.planetRadPerSec;
        const cos1 = Math.cos(theta1);
        const sin1 = Math.sin(theta1);
        const px = curCx + curHalfW * (ring.rxNorm * cos1 * cosA - ring.ryNorm * sin1 * sinA);
        const py = curCy + curHalfH * (ring.rxNorm * cos1 * sinA + ring.ryNorm * sin1 * cosA);
        const pEl = planetRefs.current[idx];
        if (pEl) {
          pEl.setAttribute('transform', `translate(${px.toFixed(2)}, ${py.toFixed(2)})`);
        }

        const theta2 = theta1 + Math.PI;
        const cos2 = Math.cos(theta2);
        const sin2 = Math.sin(theta2);
        const mx = curCx + curHalfW * (ring.rxNorm * cos2 * cosA - ring.ryNorm * sin2 * sinA);
        const my = curCy + curHalfH * (ring.rxNorm * cos2 * sinA + ring.ryNorm * sin2 * cosA);
        const mEl = moonRefs.current[idx];
        if (mEl) {
          mEl.setAttribute('transform', `translate(${mx.toFixed(2)}, ${my.toFixed(2)})`);
        }
      });
    };

    applyPositions(elapsedRef.current);

    if (typeof window === 'undefined' || !window.requestAnimationFrame) {
      return undefined;
    }

    const tick = (now) => {
      const delta =
        lastTime === null ? 1 / 60 : Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      elapsedRef.current += delta;
      applyPositions(elapsedRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={hostRef} className="pointer-events-none relative h-full w-full">
      <svg viewBox={`0 0 ${box.width} ${box.height}`} className="h-full w-full">
        <defs>
          <linearGradient id="triEllipseRose" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#F43F5E" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#EC4899" stopOpacity="0.54" />
          </linearGradient>
          <linearGradient id="triEllipseTeal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#20C9B5" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#34D399" stopOpacity="0.54" />
          </linearGradient>
          <linearGradient id="triEllipseGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E9BD76" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#FB923C" stopOpacity="0.54" />
          </linearGradient>
          <linearGradient id="triEllipseCyan" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.54" />
          </linearGradient>
          <linearGradient id="triEllipseViolet" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.54" />
          </linearGradient>

          <radialGradient id="planetRose3D" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FFE4E6" />
            <stop offset="48%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>
          <radialGradient id="planetTeal3D" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#CCFBF1" />
            <stop offset="48%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#115E59" />
          </radialGradient>
          <radialGradient id="planetGold3D" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
          <radialGradient id="planetCyan3D" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="48%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0C4A6E" />
          </radialGradient>
          <radialGradient id="planetViolet3D" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#EDE9FE" />
            <stop offset="48%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#3B0764" />
          </radialGradient>
        </defs>

        {LAPTOP_FIT_RINGS.map((ring, idx) => {
          const rx = ring.rxNorm * 500;
          const ry = ring.ryNorm * 500;
          return (
            <g key={ring.id} data-ui={ring.dataUi}>
              {/* Exact screen-aspect-matched rotating elliptical track */}
              <g transform={`translate(${cx} ${cy}) scale(${sx} ${sy})`}>
                <g
                  ref={(el) => {
                    ringRotRefs.current[idx] = el;
                  }}
                  transform={`rotate(${ring.angleFrom})`}
                >
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={rx}
                    ry={ry}
                    fill="none"
                    stroke={ring.glow}
                    strokeWidth="12"
                    strokeOpacity="0.18"
                    vectorEffect="non-scaling-stroke"
                  />
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={rx}
                    ry={ry}
                    fill="none"
                    stroke={ring.stroke}
                    strokeWidth="3.2"
                    vectorEffect="non-scaling-stroke"
                  />
                  <ellipse
                    ref={(el) => {
                      pulseRefs.current[idx] = el;
                    }}
                    cx="0"
                    cy="0"
                    rx={rx}
                    ry={ry}
                    fill="none"
                    stroke="#F8FAFC"
                    strokeWidth="1.5"
                    strokeOpacity="0.6"
                    strokeDasharray={ring.dash}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              </g>

              {/* Spherical 3D-shaded planet glued cleanly to the exact screen-fitted ellipse */}
              <g
                ref={(el) => {
                  planetRefs.current[idx] = el;
                }}
                transform={`translate(${cx + halfW * ring.rxNorm} ${cy})`}
              >
                <circle cx="0" cy="0" r="18" fill={ring.planetAura} fillOpacity="0.26" />
                <circle cx="0" cy="0" r="11" fill={ring.planetFill} />
              </g>
              <g
                ref={(el) => {
                  moonRefs.current[idx] = el;
                }}
                transform={`translate(${cx - halfW * ring.rxNorm} ${cy})`}
              >
                <circle cx="0" cy="0" r="11.5" fill={ring.planetColor2} fillOpacity="0.25" />
                <circle cx="0" cy="0" r="6" fill={ring.planetColor2} />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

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

      {/* Spiral Galaxy Core + 3 Equal-Size Elliptical Rings at -38°, 0°, +38° Filling Laptop Screen */}
      <div
        data-ui="eldora-orbital-universe"
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 top-[76px] flex items-center justify-center overflow-hidden',
          isDashboard ? 'opacity-45 dark:opacity-75' : 'opacity-72 dark:opacity-100'
        )}
      >
        {/* Continuous 360° Rotating Spiral Galaxy Disc at Exact Shared Center */}
        <svg
          viewBox="0 0 400 400"
          fill="none"
          data-ui="galaxy-spiral-core"
          className="galaxy-spiral-360 absolute h-[340px] w-[340px] opacity-45 sm:h-[440px] sm:w-[440px]"
        >
          <defs>
            <radialGradient id="galaxyCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#A5B4FC" stopOpacity="0.6" />
              <stop offset="40%" stopColor="#6366F1" stopOpacity="0.28" />
              <stop offset="75%" stopColor="#22D3EE" stopOpacity="0.12" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <circle cx="200" cy="200" r="185" fill="url(#galaxyCoreGlow)" />
          <path
            d="M200 200 C235 170, 265 110, 225 68 C175 20, 82 65, 70 148"
            stroke="#818CF8"
            strokeOpacity="0.4"
            strokeWidth="2"
            strokeDasharray="5 7"
            strokeLinecap="round"
          />
          <path
            d="M200 200 C165 230, 135 290, 175 332 C225 380, 318 335, 330 252"
            stroke="#22D3EE"
            strokeOpacity="0.36"
            strokeWidth="2"
            strokeDasharray="5 7"
            strokeLinecap="round"
          />
        </svg>

        <ScreenFitOrbitalStage />
      </div>

      {/* Gliding Deep-Space Vector Starship Probe */}
      <div
        aria-hidden="true"
        data-ui="space-starship-glide"
        className={cn(
          'animate-starship-glide pointer-events-none fixed left-0 top-[24%] hidden sm:block',
          isDashboard ? 'opacity-30 dark:opacity-50' : 'opacity-45 dark:opacity-80'
        )}
      >
        <div className="flex items-center">
          <div className="h-[2px] w-24 bg-gradient-to-r from-transparent via-cyan-400/70 to-indigo-400 blur-[0.5px]" />
          <svg viewBox="0 0 42 22" fill="none" className="h-5 w-10 drop-shadow-[0_0_10px_rgba(34,211,238,0.75)]">
            <path d="M40 11 L14 3 L18 11 L14 19 Z" fill="url(#shipHull)" />
            <path d="M18 11 L4 8 L8 11 L4 14 Z" fill="#22D3EE" fillOpacity="0.85" />
            <circle cx="25" cy="11" r="2.2" fill="#E0F2FE" />
            <defs>
              <linearGradient id="shipHull" x1="14" y1="3" x2="40" y2="19" gradientUnits="userSpaceOnUse">
                <stop stopColor="#818CF8" />
                <stop offset="1" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
          </svg>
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
