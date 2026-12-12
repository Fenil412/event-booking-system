import { useEffect, useRef, useState } from 'react';
import useUiStore from '@/store/uiStore.js';

export function CustomCursor() {
  const cursorEnabled = useUiStore((s) => s.cursorEnabled);
  const hideNativeCursor = useUiStore((s) => s.hideNativeCursor);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const trail1Ref = useRef(null);
  const trail2Ref = useRef(null);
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
    const trail1Pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const trail2Pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let scale = 1;
    let reticleAngle = 45;
    let currentAngle = 45;
    let visible = false;
    let pressed = false;
    let cursorLabel = '';
    let renderedLabel = '';
    let touchHideTimer = null;
    let rafId = null;

    const applyVisuals = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const trail1 = trail1Ref.current;
      const trail2 = trail2Ref.current;
      const pill = pillRef.current;
      if (dot && ring) {
        const lerp = reducedMotion ? 1 : 0.2;
        ringPos.x += (target.x - ringPos.x) * lerp;
        ringPos.y += (target.y - ringPos.y) * lerp;
        trail1Pos.x += (ringPos.x - trail1Pos.x) * (reducedMotion ? 1 : 0.14);
        trail1Pos.y += (ringPos.y - trail1Pos.y) * (reducedMotion ? 1 : 0.14);
        trail2Pos.x += (trail1Pos.x - trail2Pos.x) * (reducedMotion ? 1 : 0.1);
        trail2Pos.y += (trail1Pos.y - trail2Pos.y) * (reducedMotion ? 1 : 0.1);
        currentAngle += (reticleAngle + (pressed ? 22 : 0) - currentAngle) * (reducedMotion ? 1 : 0.18);

        const effectiveScale = pressed ? scale * 0.78 : scale;
        const opacityVal = visible ? '1' : '0';
        dot.style.opacity = opacityVal;
        ring.style.opacity = opacityVal;
        dot.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%) rotate(${pressed ? 45 : 0}deg) scale(${pressed ? 0.8 : 1})`;
        ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) rotate(${currentAngle.toFixed(1)}deg) scale(${effectiveScale})`;

        if (trail1) {
          trail1.style.opacity = visible && !reducedMotion ? '0.52' : '0';
          trail1.style.transform = `translate3d(${trail1Pos.x}px, ${trail1Pos.y}px, 0) translate(-50%, -50%) rotate(45deg) scale(${(effectiveScale * 0.65).toFixed(2)})`;
        }
        if (trail2) {
          trail2.style.opacity = visible && !reducedMotion ? '0.28' : '0';
          trail2.style.transform = `translate3d(${trail2Pos.x}px, ${trail2Pos.y}px, 0) translate(-50%, -50%) rotate(0deg) scale(${(effectiveScale * 0.45).toFixed(2)})`;
        }

        if (pill) {
          const showPill = visible && Boolean(cursorLabel);
          if (cursorLabel !== renderedLabel) {
            pill.textContent = cursorLabel;
            renderedLabel = cursorLabel;
          }
          pill.style.opacity = showPill ? '1' : '0';
          pill.style.transform = `translate3d(${ringPos.x + 24}px, ${ringPos.y + 22}px, 0) scale(${showPill ? 1 : 0.9})`;
        }
      }
      rafId = window.requestAnimationFrame(applyVisuals);
    };

    const detectContext = (el) => {
      if (!el || !(el instanceof Element)) {
        scale = 1;
        reticleAngle = 45;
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
        scale = 1.45;
        reticleAngle = 0;
        cursorLabel = explicitLabel;
      } else if (el.closest('[data-cursor="card"]')) {
        scale = 1.65;
        reticleAngle = 90;
        cursorLabel = explicitLabel || 'View';
      } else if (el.closest('img, [data-cursor="image"]')) {
        scale = 1.55;
        reticleAngle = 135;
        cursorLabel = explicitLabel || 'Zoom';
      } else if (el.closest('a')) {
        scale = 1.3;
        reticleAngle = 0;
        cursorLabel = explicitLabel;
      } else {
        scale = 1;
        reticleAngle = 45;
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
      data-cursor-shape="cosmic-reticle"
      className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden"
    >
      {/* Distant Cosmic Ghost Trails */}
      <div
        ref={trail2Ref}
        className="fixed left-0 top-0 h-3 w-3 rotate-45 border border-brand-cyan/60 opacity-0 will-change-transform"
      />
      <div
        ref={trail1Ref}
        className="fixed left-0 top-0 h-5 w-5 rounded-sm border border-brand-violet/60 bg-brand-indigo/10 opacity-0 backdrop-blur-[1px] will-change-transform"
      />

      {/* Geometric Diamond Corner-Bracket Reticle (replaces standard circle ring) */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-9 w-9 opacity-0 transition-opacity duration-150 will-change-transform"
        style={{
          filter: 'drop-shadow(0 0 10px var(--cursor-glow))',
        }}
      >
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full">
          <path d="M5 13 V5 H13" stroke="var(--cursor-ring)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 5 H35 V13" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 27 V35 H27" stroke="var(--cursor-ring)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 35 H5 V27" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* 4-Point Cosmic Star Core Spark */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-4 w-4 opacity-0 transition-opacity duration-150 will-change-transform"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
          <path
            d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
            fill="var(--cursor-dot)"
            stroke="var(--bg-card)"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      <div
        ref={pillRef}
        data-testid="custom-cursor-pill"
        className="fixed left-0 top-0 rounded-md border border-brand-cyan/40 bg-surface-card/95 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-primary opacity-0 shadow-lg shadow-indigo-500/20 backdrop-blur-md transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}

export default CustomCursor;
