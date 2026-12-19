'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, ScrollTrigger } from '@/lib/gsap';

interface ArchTransitionContextValue {
  go: (href: string, fromElement?: HTMLElement | null) => void;
}

const ArchTransitionContext = createContext<ArchTransitionContextValue>({
  go: () => {},
});

export function ArchTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const activeTransitionRef = useRef(false);
  const fallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    ensureGsap();
    return () => {
      if (fallbackTimerRef.current) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay || !activeTransitionRef.current) return;

    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    gsap.to(overlay, {
      opacity: 0,
      duration: 0.65,
      delay: 0.12,
      ease: MOTION.settle,
      onComplete: () => {
        overlay.style.display = 'none';
        overlay.style.opacity = '1';
        overlay.style.clipPath = '';
        activeTransitionRef.current = false;
      },
    });
  }, [pathname]);

  const go = useCallback(
    (href: string, fromElement?: HTMLElement | null) => {
      const normalizedTarget = href.endsWith('/') || href.includes('#') ? href : `${href}/`;

      if (prefersReducedMotion() || !overlayRef.current || !fromElement) {
        router.push(normalizedTarget);
        return;
      }

      if (normalizedTarget === pathname) return;

      ensureGsap();
      const overlay = overlayRef.current;
      const rect = fromElement.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const top = Math.max(0, Math.round(rect.top));
      const right = Math.max(0, Math.round(vw - rect.right));
      const bottom = Math.max(0, Math.round(vh - rect.bottom));
      const left = Math.max(0, Math.round(rect.left));
      const r = Math.round(rect.width / 2);

      // GPU-composited clip-path transition (zero layout thrashing)
      const startClip = `inset(${top}px ${right}px ${bottom}px ${left}px round ${r}px ${r}px 0px 0px)`;
      const endClip = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)';

      activeTransitionRef.current = true;
      router.prefetch(normalizedTarget);
      gsap.killTweensOf(overlay);
      gsap.set(overlay, {
        display: 'block',
        opacity: 1,
        clipPath: startClip,
      });

      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = window.setTimeout(() => {
        if (overlayRef.current && activeTransitionRef.current) {
          overlayRef.current.style.display = 'none';
          overlayRef.current.style.opacity = '1';
          overlayRef.current.style.clipPath = '';
          activeTransitionRef.current = false;
        }
      }, 4500);

      gsap.to(overlay, {
        clipPath: endClip,
        duration: 0.95,
        ease: MOTION.reveal,
        onComplete: () => {
          router.push(normalizedTarget);
        },
      });
    },
    [pathname, router],
  );

  return (
    <ArchTransitionContext.Provider value={{ go }}>
      {children}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[95] hidden bg-tone1 will-change-[clip-path,opacity]"
      />
    </ArchTransitionContext.Provider>
  );
}

export function useArchTransition() {
  return useContext(ArchTransitionContext);
}
