'use client';

import type { RefObject } from 'react';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap';

export function useReveals(scopeRef: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root || prefersReducedMotion()) return;

      ensureGsap();

      root.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
        const spans = el.querySelectorAll<HTMLElement>('.line-mask > span');
        if (!spans.length) return;
        gsap.from(spans, {
          yPercent: 110,
          duration: MOTION.revealDur,
          ease: MOTION.settle,
          stagger: 0.08,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });

      root.querySelectorAll<HTMLElement>('[data-reveal="mask"]').forEach((el) => {
        const delay = Number(el.dataset.delay ?? 0);
        gsap.fromTo(
          el,
          { clipPath: 'inset(100% 0 0 0)' },
          {
            clipPath: 'inset(0% 0 0 0)',
            duration: 1.3,
            delay,
            ease: MOTION.reveal,
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      root.querySelectorAll<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
        const delay = Number(el.dataset.delay ?? 0);
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 1.1,
          delay,
          ease: MOTION.settle,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      root.querySelectorAll<HTMLElement>('[data-speed]').forEach((el) => {
        const speed = Number(el.dataset.speed ?? 1);
        if (speed === 1 || Number.isNaN(speed)) return;
        const delta = Math.max(-60, Math.min(60, (speed - 1) * 500));
        gsap.fromTo(
          el,
          { y: delta },
          {
            y: -delta,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    },
    { scope: scopeRef },
  );
}
