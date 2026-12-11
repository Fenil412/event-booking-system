import { useEffect, useRef, useState } from 'react';
import useUiStore from '@/store/uiStore.js';

export function CustomCursor() {
  const cursorEnabled = useUiStore((s) => s.cursorEnabled);
  const hideNativeCursor = useUiStore((s) => s.hideNativeCursor);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pillRef = useRef(null);
  const supported = Boolean(cursorEnabled);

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
    if (!supported || typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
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
        const lerp = reducedMotion ? 1 : 0.2;
        ringPos.x += (target.x - ringPos.x) * lerp;
        ringPos.y += (target.y - ringPos.y) * lerp;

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
          pill.style.transform = `translate3d(${ringPos.x + 20}px, ${ringPos.y + 20}px, 0) scale(${showPill ? 1 : 0.92})`;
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
          }, 550);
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
      }, 550);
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

    document.addEventListener('pointermove', onPointerEvent, { capture: true, passive: true });
    document.addEventListener('pointerdown', onPointerEvent, { capture: true, passive: true });
    document.addEventListener('pointerup', onPointerEvent, { capture: true, passive: true });
    document.addEventListener('touchstart', onTouchMoveOrStart, { capture: true, passive: true });
    document.addEventListener('touchmove', onTouchMoveOrStart, { capture: true, passive: true });
    document.addEventListener('touchend', onTouchEnd, { capture: true, passive: true });
    document.addEventListener('mousemove', onMouseMove, { capture: true, passive: true });
    document.addEventListener('mousedown', onMouseDown, { capture: true, passive: true });
    document.addEventListener('mouseup', onMouseUp, { capture: true, passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(applyVisuals);

    return () => {
      if (touchHideTimer) clearTimeout(touchHideTimer);
      document.removeEventListener('pointermove', onPointerEvent, { capture: true });
      document.removeEventListener('pointerdown', onPointerEvent, { capture: true });
      document.removeEventListener('pointerup', onPointerEvent, { capture: true });
      document.removeEventListener('touchstart', onTouchMoveOrStart, { capture: true });
      document.removeEventListener('touchmove', onTouchMoveOrStart, { capture: true });
      document.removeEventListener('touchend', onTouchEnd, { capture: true });
      document.removeEventListener('mousemove', onMouseMove, { capture: true });
      document.removeEventListener('mousedown', onMouseDown, { capture: true });
      document.removeEventListener('mouseup', onMouseUp, { capture: true });
      document.removeEventListener('mouseleave', onMouseLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [supported, hideNativeCursor]);

  if (!supported) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="custom-cursor-layer"
      className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden"
    >
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-9 w-9 border-2 opacity-0 ring-1 ring-white/30 transition-[border-radius,opacity] duration-150 will-change-transform dark:ring-black/30"
        style={{
          borderColor: 'var(--cursor-ring)',
          backgroundColor: 'var(--cursor-glow)',
          boxShadow: '0 0 22px var(--cursor-glow)',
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
