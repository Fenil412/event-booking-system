import { motion, useScroll, useSpring } from 'framer-motion';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useTheme } from '@/hooks/useTheme.js';
import useUiStore from '@/store/uiStore.js';

const LazySnowfall = lazy(() => import('react-snowfall'));

/** Aceternity / Eldora UI inspired Aurora + Architectural Grid + Light Beams Backdrop */
export function AuroraBeamsBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="bg-grid-pattern absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
      <div
        className="animate-aurora absolute -left-24 -top-28 h-[420px] w-[420px] rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--aurora-1)' }}
      />
      <div
        className="animate-aurora absolute -right-24 top-8 h-[360px] w-[360px] rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--aurora-2)', animationDelay: '-4s' }}
      />
      <div
        className="animate-aurora absolute bottom-0 left-1/3 h-[340px] w-[340px] rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--aurora-3)', animationDelay: '-8s' }}
      />
      <div
        className="animate-beam absolute left-1/4 top-[-20%] h-[140%] w-24 opacity-40 blur-2xl"
        style={{
          background:
            'linear-gradient(180deg, transparent, rgba(99, 102, 241, 0.22), rgba(34, 211, 238, 0.16), transparent)',
        }}
      />
    </div>
  );
}

/** Lightweight CSS transform-only geometric shapes (disabled on small mobile & reduced-motion) */
export function FloatingGeometricShapes() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block"
    >
      <div
        className="animate-float absolute left-[8%] top-[18%] h-12 w-12 rotate-45 rounded-2xl border border-brand-indigo/20 bg-brand-indigo/5 backdrop-blur-[1px]"
        style={{ animationDelay: '-1s' }}
      />
      <div
        className="animate-float absolute right-[10%] top-[24%] h-8 w-20 -rotate-12 rounded-full border border-brand-cyan/25 bg-brand-cyan/5"
        style={{ animationDelay: '-3s' }}
      />
      <div
        className="animate-float absolute bottom-[16%] left-[16%] h-10 w-10 rotate-12 rounded-xl border border-brand-violet/25 bg-brand-violet/5"
        style={{ animationDelay: '-4.5s' }}
      />
    </div>
  );
}

/** Subtle thin gradient scroll progress bar along top of viewport */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-brand-indigo via-brand-cyan to-brand-violet"
    />
  );
}

/**
 * Optional ambient snowfall particle overlay (homepage only, disabled on touch
 * low-power viewports and prefers-reduced-motion).
 */
export function FestiveSnowfall() {
  const snowfallEnabled = useUiStore((s) => s.snowfallEnabled);
  const { isDark } = useTheme();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isTest = typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const wideDesktop = window.innerWidth >= 768;
    setAllowed(snowfallEnabled && !isTest && !reduced && wideDesktop);
  }, [snowfallEnabled]);

  if (!allowed) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <Suspense fallback={null}>
        <LazySnowfall
          snowflakeCount={45}
          radius={[0.8, 2.6]}
          speed={[0.4, 1.4]}
          wind={[-0.3, 0.6]}
          color={isDark ? 'rgba(255,255,255,0.45)' : 'rgba(99,102,241,0.28)'}
        />
      </Suspense>
    </div>
  );
}

/** Smooth count-up statistic number using IntersectionObserver + RAF */
export function AnimatedCounter({ value = 0, formatter }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.25 });
  const prevTargetRef = useRef(0);

  useEffect(() => {
    if (!inView) return undefined;
    const startVal = prevTargetRef.current;
    prevTargetRef.current = target;
    if (startVal === target) {
      setDisplay(target);
      return undefined;
    }

    const duration = 650;
    const startTime = performance.now();
    let frameId = null;

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [target, inView]);

  return <span ref={ref}>{formatter ? formatter(display) : display}</span>;
}
