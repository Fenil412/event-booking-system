import { motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  Calendar,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const FALLBACK_ICONS = {
  ticket: Ticket,
  calendar: Calendar,
  sparkles: Sparkles,
  analytics: BarChart3,
  shield: ShieldCheck,
  bell: Bell,
  search: Search,
  users: Users,
};

const ICON_PALETTES = {
  ticket: [0.388, 0.4, 0.945, 1],
  calendar: [0.133, 0.827, 0.933, 1],
  sparkles: [0.545, 0.361, 0.965, 1],
  analytics: [0.063, 0.725, 0.506, 1],
  shield: [0.063, 0.725, 0.506, 1],
  bell: [0.961, 0.62, 0.043, 1],
  search: [0.231, 0.51, 0.965, 1],
  users: [0.388, 0.4, 0.945, 1],
};

/**
 * Generates multi-layer offline-safe Lottie 5.x vector animations tailored per icon
 * category so @lordicon/react's Player animates distinctly with zero CDN/CSP latency.
 */
function buildSemanticLottieIcon(name = 'sparkles') {
  const strokeColor = ICON_PALETTES[name] || ICON_PALETTES.sparkles;
  const secondaryColor = [0.133, 0.827, 0.933, 0.9];

  const outerShape =
    name === 'shield' || name === 'sparkles'
      ? {
          ty: 'sr',
          sy: 1,
          d: 1,
          pt: { a: 0, k: name === 'sparkles' ? 4 : 6 },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: 0 },
          ir: { a: 0, k: name === 'sparkles' ? 7 : 11 },
          or: { a: 0, k: 15 },
          nm: 'poly',
        }
      : {
          ty: 'rc',
          d: 1,
          s: { a: 0, k: name === 'ticket' ? [28, 18] : [26, 26] },
          p: { a: 0, k: [0, 0] },
          r: { a: 0, k: name === 'analytics' ? 4 : 7 },
          nm: 'frame',
        };

  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: 26,
    w: 48,
    h: 48,
    nm: `lordicon-${name}`,
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: 'primary-ring',
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: {
            a: 1,
            k: [
              { t: 0, s: [0] },
              { t: 13, s: [name === 'bell' ? -16 : 14] },
              { t: 26, s: [0] },
            ],
          },
          p: { a: 0, k: [24, 24, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [92, 92, 100] },
              { t: 13, s: [112, 112, 100] },
              { t: 26, s: [92, 92, 100] },
            ],
          },
        },
        shapes: [
          outerShape,
          {
            ty: 'st',
            c: { a: 0, k: strokeColor },
            o: { a: 0, k: 100 },
            w: { a: 0, k: 2.8 },
            lc: 2,
            lj: 2,
            nm: 'stroke',
          },
        ],
        ip: 0,
        op: 26,
        st: 0,
      },
      {
        ddd: 0,
        ind: 2,
        ty: 4,
        nm: 'accent-pulse',
        sr: 1,
        ks: {
          o: {
            a: 1,
            k: [
              { t: 0, s: [20] },
              { t: 13, s: [85] },
              { t: 26, s: [20] },
            ],
          },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [24, 24, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [65, 65, 100] },
              { t: 13, s: [118, 118, 100] },
              { t: 26, s: [65, 65, 100] },
            ],
          },
        },
        shapes: [
          {
            ty: 'el',
            d: 1,
            s: { a: 0, k: [32, 32] },
            p: { a: 0, k: [0, 0] },
            nm: 'halo',
          },
          {
            ty: 'st',
            c: { a: 0, k: secondaryColor },
            o: { a: 0, k: 75 },
            w: { a: 0, k: 1.8 },
            nm: 'halo-stroke',
          },
        ],
        ip: 0,
        op: 26,
        st: 0,
      },
    ],
  };
}

/**
 * Animated icon backed by @lordicon/react Player (lottie_light SVG renderer) in live
 * browser runtimes, with Framer Motion + Lucide crisp vector fallback for SSR/JSDOM.
 */
export function LordIcon({
  name = 'sparkles',
  size = 20,
  className = '',
  trigger = 'hover',
  playOnMount = false,
}) {
  const Icon = FALLBACK_ICONS[name] || Sparkles;
  const [PlayerComp, setPlayerComp] = useState(null);
  const playerRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const lottieData = useMemo(() => buildSemanticLottieIcon(name), [name]);

  useEffect(() => {
    const isTest = typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test';
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (isTest || reduced || typeof window === 'undefined') return undefined;

    let active = true;
    import('@lordicon/react')
      .then((mod) => {
        if (active && mod?.Player) {
          setPlayerComp(() => mod.Player);
        }
      })
      .catch(() => {
        // Silent fallback
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (playOnMount && playerRef.current?.playFromBeginning) {
      playerRef.current.playFromBeginning();
    }
  }, [playOnMount, PlayerComp]);

  const handleInteraction = () => {
    setHovered(true);
    if (playerRef.current?.playFromBeginning) {
      playerRef.current.playFromBeginning();
    }
  };

  return (
    <motion.span
      onMouseEnter={trigger === 'hover' ? handleInteraction : undefined}
      onMouseLeave={() => setHovered(false)}
      onClick={trigger === 'click' ? handleInteraction : undefined}
      animate={hovered ? { scale: 1.12, rotate: [0, -6, 6, 0] } : { scale: 1, rotate: 0 }}
      transition={{ duration: 0.32 }}
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {PlayerComp ? (
        <span className="pointer-events-none absolute -inset-1 opacity-45" aria-hidden="true">
          <PlayerComp ref={playerRef} icon={lottieData} size={size + 8} />
        </span>
      ) : null}
      <Icon style={{ width: size, height: size }} aria-hidden="true" />
    </motion.span>
  );
}

export default LordIcon;
