import { useEffect, useRef, useState } from 'react';
import useUiStore from '@/store/uiStore.js';

export function CustomCursor() {
  const cursorEnabled = useUiStore((s) => s.cursorEnabled);
  const hideNativeCursor = useUiStore((s) => s.hideNativeCursor);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pillRef = useRef(null);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const evaluate = () => {
      // Support customized cursor across all screen sizes whenever enabled (unless reduced motion)
      setSupported(cursorEnabled && !reducedMotion?.matches);
    };

    evaluate();
    reducedMotion?.addEventListener?.('change', evaluate);
    return () => {
      reducedMotion?.removeEventListener?.('change', evaluate);
    };
  }, [cursorEnabled]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    if (supported && hideNativeCursor) {
      root.classList.add('custom-cursor-active');
    } else {
      root.classList.remove('custom-cursor-active');
    }
    return () => {
      root.classList.remove('custom-cursor-active');
    };
  }, [supported, hideNativeCursor]);

  useEffect(() => {
    if (!supported) return undefined;

    const target = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let scale = 1;
    let ringBorderRadius = '9999px';
    let visible = false;
    let pressed = false;
    let cursorLabel = '';
    let renderedLabel = '';
    let touchHideTimer = null;
    let rafId = null;

    const applyVisuals = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const pill = pillRef.current;
      if (dot && ring) {
        ringPos.x += (target.x - ringPos.x) * 0.18;
        ringPos.y += (target.y - ringPos.y) * 0.18;

        const effectiveScale = pressed ? scale * 0.82 : scale;
        dot.style.opacity = visible ? '1' : '0';
        ring.style.opacity = visible ? '1' : '0';
        dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%) scale(${pressed ? 0.72 : 1})`;
        ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${effectiveScale})`;
        ring.style.borderRadius = ringBorderRadius;

        if (pill) {
          const showPill = visible && Boolean(cursorLabel);
          if (cursorLabel !== renderedLabel) {
            pill.textContent = cursorLabel;
            renderedLabel = cursorLabel;
          }
          pill.style.opacity = showPill ? '1' : '0';
          pill.style.transform = `translate3d(${ringPos.x + 18}px, ${ringPos.y + 18}px, 0) scale(${showPill ? 1 : 0.92})`;
        }
      }
      rafId = window.requestAnimationFrame(applyVisuals);
    };

    const detectContext = (el) => {
      if (!el || !(el instanceof Element)) {
        scale = 1;
        ringBorderRadius = '9999px';
        cursorLabel = '';
        visible = true;
        return;
      }

      // Preserve native text selection & select cursors cleanly on inputs
      if (el.closest('input, textarea, select, [contenteditable="true"]')) {
        visible = false;
        cursorLabel = '';
        return;
      }

      visible = true;
      const labelEl = el.closest('[data-cursor-label]');
      const explicitLabel = labelEl?.getAttribute('data-cursor-label') || '';

      if (el.closest('button, [role="button"]')) {
        scale = 1.55;
        ringBorderRadius = '12px';
        cursorLabel = explicitLabel;
      } else if (el.closest('[data-cursor="card"]')) {
        scale = 1.75;
        ringBorderRadius = '16px';
        cursorLabel = explicitLabel || 'View';
      } else if (el.closest('img, [data-cursor="image"]')) {
        scale = 1.65;
        ringBorderRadius = '9999px';
        cursorLabel = explicitLabel || 'Zoom';
      } else if (el.closest('a')) {
        scale = 1.35;
        ringBorderRadius = '9999px';
        cursorLabel = explicitLabel;
      } else {
        scale = 1;
        ringBorderRadius = '9999px';
        cursorLabel = explicitLabel;
      }
    };

    const onPointerEvent = (e) => {
      if (touchHideTimer) {
        clearTimeout(touchHideTimer);
        touchHideTimer = null;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      if (e.pointerType === 'touch') {
        pressed = e.type === 'pointerdown';
        detectContext(e.target);
        if (e.type === 'pointerup' || e.type === 'pointercancel') {
          touchHideTimer = setTimeout(() => {
            visible = false;
            cursorLabel = '';
          }, 500);
        }
        return;
      }
      detectContext(e.target);
    };

    const onTouchMoveOrStart = (e) => {
      const touch = e.touches?.[0];
      if (!touch) return;
      if (touchHideTimer) {
        clearTimeout(touchHideTimer);
        touchHideTimer = null;
      }
      target.x = touch.clientX;
      target.y = touch.clientY;
      pressed = true;
      detectContext(e.target);
    };

    const onTouchEnd = () => {
      pressed = false;
      touchHideTimer = setTimeout(() => {
        visible = false;
        cursorLabel = '';
      }, 500);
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
      cursorLabel = '';
    };

    window.addEventListener('pointermove', onPointerEvent, { passive: true });
    window.addEventListener('pointerdown', onPointerEvent, { passive: true });
    window.addEventListener('pointerup', onPointerEvent, { passive: true });
    window.addEventListener('touchstart', onTouchMoveOrStart, { passive: true });
    window.addEventListener('touchmove', onTouchMoveOrStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(applyVisuals);

    return () => {
      if (touchHideTimer) clearTimeout(touchHideTimer);
      window.removeEventListener('pointermove', onPointerEvent);
      window.removeEventListener('pointerdown', onPointerEvent);
      window.removeEventListener('pointerup', onPointerEvent);
      window.removeEventListener('touchstart', onTouchMoveOrStart);
      window.removeEventListener('touchmove', onTouchMoveOrStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [supported, hideNativeCursor]);

  if (!supported) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="custom-cursor-layer"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 border-2 opacity-0 ring-1 ring-white/25 transition-[border-radius,opacity] duration-150 will-change-transform dark:ring-black/30"
        style={{
          borderColor: 'var(--cursor-ring)',
          backgroundColor: 'var(--cursor-glow)',
          boxShadow: '0 0 18px var(--cursor-glow)',
        }}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-2.5 w-2.5 rounded-full opacity-0 transition-opacity duration-150 will-change-transform"
        style={{
          backgroundColor: 'var(--cursor-dot)',
          boxShadow: '0 0 0 1.5px var(--bg-card)',
        }}
      />
      <div
        ref={pillRef}
        data-testid="custom-cursor-pill"
        className="fixed left-0 top-0 rounded-full border border-surface-border bg-surface-card/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink-primary opacity-0 shadow-md backdrop-blur-md transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}

export default CustomCursor;
