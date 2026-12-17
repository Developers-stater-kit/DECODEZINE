'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ensureGsap, gsap, MOTION, prefersReducedMotion } from '@/lib/gsap';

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
  }, []);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay || !activeTransitionRef.current) return;

    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    window.scrollTo(0, 0);
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.7,
      delay: 0.15,
      ease: MOTION.settle,
      onComplete: () => {
        overlay.style.display = 'none';
        overlay.style.opacity = '1';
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
      const startRadius = `${Math.round(rect.width / 2)}px ${Math.round(rect.width / 2)}px 0 0`;

      activeTransitionRef.current = true;
      router.prefetch(normalizedTarget);
      gsap.killTweensOf(overlay);
      gsap.set(overlay, {
        display: 'block',
        opacity: 1,
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        borderRadius: startRadius,
      });

      if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = window.setTimeout(() => {
        if (overlayRef.current && activeTransitionRef.current) {
          overlayRef.current.style.display = 'none';
          overlayRef.current.style.opacity = '1';
          activeTransitionRef.current = false;
        }
      }, 4500);

      gsap.to(overlay, {
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        borderRadius: '0px 0px 0 0',
        duration: 1.1,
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
        className="fixed z-[90] hidden bg-tone1 pointer-events-none"
      />
    </ArchTransitionContext.Provider>
  );
}

export function useArchTransition() {
  return useContext(ArchTransitionContext);
}
