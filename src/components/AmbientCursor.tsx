'use client';

import React, { useEffect, useRef } from 'react';
import { ensureGsap, gsap, prefersReducedMotion } from '@/lib/gsap';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], summary, label';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';
const EXPAND_SELECTOR = '[data-cursor="expand"]';

export function AmbientCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const spot = spotRef.current;
    if (!dot || !ring || !spot) return;

    ensureGsap();
    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    gsap.set([dot, ring, spot], {
      xPercent: -50,
      yPercent: -50,
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.35,
    });

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.14, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.14, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' });
    const spotX = gsap.quickTo(spot, 'x', { duration: 0.9, ease: 'power2.out' });
    const spotY = gsap.quickTo(spot, 'y', { duration: 0.9, ease: 'power2.out' });

    let visible = false;

    const setCursorState = (state: 'default' | 'interactive' | 'expand' | 'text') => {
      dot.dataset.state = state;
      ring.dataset.state = state;
    };

    const setVisible = (next: boolean) => {
      if (visible === next) return;
      visible = next;
      const val = next ? '1' : '0';
      dot.dataset.visible = val;
      ring.dataset.visible = val;
      spot.dataset.visible = val;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      setVisible(true);
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
      spotX(e.clientX);
      spotY(e.clientY);
    };

    const onPointerOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) {
        setCursorState('default');
        return;
      }
      if (target.closest(TEXT_INPUT_SELECTOR)) {
        setCursorState('text');
      } else if (target.closest(EXPAND_SELECTOR)) {
        setCursorState('expand');
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        setCursorState('interactive');
      } else {
        setCursorState('default');
      }
    };

    const onPointerDown = () => {
      ring.dataset.pressed = '1';
      dot.dataset.pressed = '1';
    };

    const onPointerUp = () => {
      delete ring.dataset.pressed;
      delete dot.dataset.pressed;
    };

    const onPointerLeave = () => {
      setVisible(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    root.addEventListener('mouseleave', onPointerLeave);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerUp);
      root.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[110] overflow-hidden">
      <div ref={spotRef} className="cursor-spotlight" data-visible="0" />
      <div ref={ringRef} className="cursor-ring" data-state="default" data-visible="0">
        <span className="cursor-ring-inner" />
      </div>
      <div ref={dotRef} className="cursor-dot" data-state="default" data-visible="0">
        <span className="cursor-dot-inner" />
      </div>
    </div>
  );
}
