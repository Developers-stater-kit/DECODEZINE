'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

let registered = false;

export function ensureGsap() {
  if (typeof window === 'undefined' || registered) return;
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

export const MOTION = {
  settle: 'expo.out',
  reveal: 'power4.inOut',
  scrub: 0.8,
  microDur: 0.24,
  uiDur: 0.6,
  revealDur: 1.2,
  cinematicDur: 1.6,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export { gsap, ScrollTrigger, useGSAP };
