import { useEffect, useRef, useState } from 'react';
import useUiStore from '@/store/uiStore.js';

export function CustomCursor() {
  const cursorEnabled = useUiStore((s) => s.cursorEnabled);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setSupported(cursorEnabled && finePointer.matches && !reducedMotion.matches);
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);

    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
    };
  }, [cursorEnabled]);

  useEffect(() => {
    if (!supported) return undefined;

    const target = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let scale = 1;
    let ringBorderRadius = '9999px';
    let visible = false;
    let pressed = false;
    let rafId = null;

    const applyVisuals = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (dot && ring) {
        ringPos.x += (target.x - ringPos.x) * 0.18;
        ringPos.y += (target.y - ringPos.y) * 0.18;

        const effectiveScale = pressed ? scale * 0.8 : scale;
        dot.style.opacity = visible ? '1' : '0';
        ring.style.opacity = visible ? '1' : '0';
        dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%) scale(${pressed ? 0.75 : 1})`;
        ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${effectiveScale})`;
        ring.style.borderRadius = ringBorderRadius;
      }
      rafId = window.requestAnimationFrame(applyVisuals);
    };

    const detectContext = (el) => {
      if (!el || !(el instanceof Element)) {
        scale = 1;
        ringBorderRadius = '9999px';
        visible = true;
        return;
      }

      // Preserve native text selection cursor cleanly on inputs
      if (el.closest('input, textarea, select, [contenteditable="true"]')) {
        visible = false;
        return;
      }

      visible = true;

      if (el.closest('button, [role="button"]')) {
        scale = 1.55;
        ringBorderRadius = '12px';
      } else if (el.closest('[data-cursor="card"]')) {
        scale = 1.8;
        ringBorderRadius = '16px';
      } else if (el.closest('img, [data-cursor="image"]')) {
        scale = 1.65;
        ringBorderRadius = '9999px';
      } else if (el.closest('a')) {
        scale = 1.35;
        ringBorderRadius = '9999px';
      } else {
        scale = 1;
        ringBorderRadius = '9999px';
      }
    };

    const onMouseMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      detectContext(e.target);
    };

    const onMouseDown = () => {
      pressed = true;
    };

    const onMouseUp = () => {
      pressed = false;
    };

    const onMouseLeave = () => {
      visible = false;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(applyVisuals);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [supported]);

  if (!supported) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 border-2 opacity-0 transition-[border-radius,opacity] duration-150 will-change-transform"
        style={{
          borderColor: 'var(--cursor-ring)',
          backgroundColor: 'var(--cursor-glow)',
        }}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-2 w-2 rounded-full opacity-0 transition-opacity duration-150 will-change-transform"
        style={{
          backgroundColor: 'var(--cursor-dot)',
        }}
      />
    </div>
  );
}

export default CustomCursor;
