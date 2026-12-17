'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { ensureGsap, gsap, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';

export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsap();

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
