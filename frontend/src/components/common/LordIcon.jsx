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
import { useEffect, useRef, useState } from 'react';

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

// Lightweight offline Lottie 5.x vector pulse animations per semantic icon category
function buildLocalLottieIcon(primaryHex = [0.388, 0.4, 0.945, 1]) {
  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: 24,
    w: 48,
    h: 48,
    nm: 'lordicon-vector',
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: 'ring',
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: {
            a: 1,
            k: [
              { t: 0, s: [0] },
              { t: 12, s: [12] },
              { t: 24, s: [0] },
            ],
          },
          p: { a: 0, k: [24, 24, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: {
            a: 1,
            k: [
              { t: 0, s: [100, 100, 100] },
              { t: 12, s: [115, 115, 100] },
              { t: 24, s: [100, 100, 100] },
            ],
          },
        },
        shapes: [
          {
            ty: 'rc',
            d: 1,
            s: { a: 0, k: [26, 26] },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 8 },
            nm: 'box',
          },
          {
            ty: 'st',
            c: { a: 0, k: primaryHex },
            o: { a: 0, k: 100 },
            w: { a: 0, k: 3.2 },
            lc: 2,
            lj: 2,
            nm: 'stroke',
          },
        ],
        ip: 0,
        op: 24,
        st: 0,
      },
    ],
  };
}

const LOCAL_ICON_DATA = buildLocalLottieIcon();

/**
 * Animated icon powered by @lordicon/react when available in browser environments,
 * seamlessly pairing crisp Lucide icons with hover/click motion so animations remain
 * offline-safe and SSR/JSDOM-safe.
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
        // Fallback to Lucide + Framer Motion silently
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
        <span className="pointer-events-none absolute -inset-1 opacity-35" aria-hidden="true">
          <PlayerComp ref={playerRef} icon={LOCAL_ICON_DATA} size={size + 8} />
        </span>
      ) : null}
      <Icon style={{ width: size, height: size }} aria-hidden="true" />
    </motion.span>
  );
}

export default LordIcon;
