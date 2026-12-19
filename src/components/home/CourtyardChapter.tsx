'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { courtyardData } from '@/utils/data-content';
import { useTheme } from '@/components/ThemeProvider';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { CourtyardFallback } from '@/components/courtyard/CourtyardFallback';
import { ensureGsap, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';

const CourtyardScene = dynamic(() => import('@/components/courtyard/CourtyardScene'), {
  ssr: false,
});

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

export function CourtyardChapter() {
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const desktopRailRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progRef = useRef({ v: 0 });
  const invalidateRef = useRef<() => void>(() => {});

  const [mountedScene, setMountedScene] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    setUseFallback(prefersReducedMotion() || !hasWebGL());
    const updateSize = () => setIsMobile(window.innerWidth < 1024);
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Lazy mount 3D canvas via IntersectionObserver (rootMargin 120%)
  useEffect(() => {
    if (useFallback || !wrapperRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMountedScene(true);
          io.disconnect();
        }
      },
      { rootMargin: '120%' },
    );
    io.observe(wrapperRef.current);
    return () => io.disconnect();
  }, [useFallback]);

  useGSAP(
    () => {
      if (useFallback || !pinRef.current) return;
      ensureGsap();

      const photoWrap = photoWrapRef.current;
      const photoImg = photoWrap?.querySelector('img');
      const canvasWrap = canvasWrapRef.current;
      const desktopRail = desktopRailRef.current;
      const caption = captionRef.current;
      const mobileBar = mobileBarRef.current;

      let lastStage = 0;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinRef.current,
          pin: true,
          start: 'top top',
          end: () => (window.innerWidth < 1024 ? '+=320%' : '+=500%'),
          scrub: 1.1,
          anticipatePin: 1,
        },
      });

      tl.to(
        progRef.current,
        {
          v: 1,
          duration: 1,
          ease: 'none',
          onUpdate: () => {
            const p = progRef.current.v;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p})`;
            }
            if (p < 0.965) {
              invalidateRef.current();
            }

            if (canvasWrap) {
              canvasWrap.style.visibility = p >= 0.975 ? 'hidden' : 'visible';
            }

            const stageIdx = courtyardData.stages.findIndex((s) => p >= s.start && p < s.end);
            const resolved = stageIdx === -1 ? courtyardData.stages.length - 1 : stageIdx;
            if (resolved !== lastStage) {
              lastStage = resolved;
              setActiveStage(resolved);
            }
          },
        },
        0,
      );

      if (desktopRail) {
        tl.to(desktopRail, { opacity: 0, duration: 0.045, ease: 'power1.out' }, 0.85);
      }

      if (photoWrap) {
        tl.fromTo(photoWrap, { opacity: 0 }, { opacity: 1, duration: 0.015 }, 0.865);
        tl.fromTo(
          photoWrap,
          { clipPath: 'inset(38% 46% 38% 46% round 999px 999px 0 0)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.095, ease: 'power2.inOut' },
          0.87,
        );
      }

      if (photoImg) {
        tl.fromTo(photoImg, { scale: 1.08 }, { scale: 1, duration: 0.1, ease: 'power2.out' }, 0.87);
      }

      if (canvasWrap) {
        tl.to(canvasWrap, { opacity: 0, duration: 0.06, ease: 'power1.inOut' }, 0.9);
      }

      if (caption) {
        tl.fromTo(
          caption,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.045, ease: 'power2.out' },
          0.95,
        );
      }

      if (mobileBar) {
        tl.to(mobileBar, { opacity: 0, duration: 0.05 }, 0.85);
      }

      return () => {
        tl.kill();
      };
    },
    { scope: wrapperRef, dependencies: [useFallback] },
  );

  if (useFallback) {
    return (
      <div id="courtyard" data-chapter="courtyard" ref={wrapperRef}>
        <CourtyardFallback />
      </div>
    );
  }

  const stage = courtyardData.stages[activeStage];

  return (
    <div id="courtyard" data-chapter="courtyard" ref={wrapperRef}>
      <section
        ref={pinRef}
        aria-label="The Courtyard — 3D architectural assembly"
        className="relative h-[100svh] w-full overflow-hidden bg-cy-bg theme-transition"
      >
        <div
          aria-hidden="true"
          className="thread-x pointer-events-none absolute inset-y-0 z-20 w-[1px] bg-thread/35"
        />

        {/* 3D Canvas */}
        <div ref={canvasWrapRef} className="absolute inset-0 z-0 will-change-[opacity]">
          {mountedScene && (
            <CourtyardScene
              progRef={progRef}
              theme={theme}
              isMobile={isMobile}
              invalidateRef={invalidateRef}
            />
          )}
        </div>

        {/* Final photograph arch portal */}
        <div
          ref={photoWrapRef}
          style={{ opacity: 0, clipPath: 'inset(38% 46% 38% 46% round 999px 999px 0 0)' }}
          className="absolute inset-0 z-10 overflow-hidden will-change-[clip-path,opacity]"
        >
          <Photo asset={courtyardData.finalAsset} tag={false} className="h-full w-full" />
          {theme === 'evening' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 55% at 55% 60%, rgba(255,180,107,0.12), rgba(24,21,18,0.42) 100%)',
              }}
            />
          )}
        </div>

        {/* Unclipped final caption */}
        <div
          ref={captionRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-deep/80 via-deep/25 to-transparent px-6 pb-8 pt-24 md:px-14 md:pb-12"
        >
          <p className="mx-auto max-w-site font-display text-3xl text-[#F5F0E7] md:text-5xl">
            {courtyardData.finalCaptionBefore}
            <em className="italic text-sandstone">{courtyardData.finalCaptionItalic}</em>
          </p>
        </div>

        {/* Desktop Copy Rail */}
        <div
          ref={desktopRailRef}
          className="pointer-events-none absolute inset-y-0 z-20 hidden w-[32vw] max-w-[420px] flex-col justify-between pb-8 pt-24 lg:flex xl:pb-10 xl:pt-28"
          style={{
            left: 'max(0px, calc((100vw - 1440px) / 2))',
            paddingLeft: '56px',
            paddingRight: '44px',
            background:
              'linear-gradient(90deg, rgb(var(--cy-bg) / 0.92) 0%, rgb(var(--cy-bg) / 0.68) 64%, transparent 100%)',
          }}
        >
          <div>
            <p className="text-label mb-2">{courtyardData.label}</p>
            <Lines
              as="h2"
              lines={[
                {
                  text: `${courtyardData.headlineBefore}${courtyardData.headlineItalic}${courtyardData.headlineAfter}`,
                  italicWord: courtyardData.headlineItalic,
                },
              ]}
              className="text-[clamp(30px,3.1vw,52px)]"
            />
          </div>

          <ol className="my-2 space-y-1.5 xl:space-y-2.5" aria-label="Courtyard construction stages">
            {courtyardData.stages.map((item, idx) => {
              const isCurrent = idx === activeStage;
              return (
                <li key={item.number} aria-current={isCurrent ? 'step' : undefined}>
                  <div className="flex items-baseline gap-3">
                    <span
                      className={`text-xs tracking-[0.14em] ${
                        isCurrent ? 'text-accent' : 'text-muted/65'
                      }`}
                    >
                      {item.number}
                    </span>
                    <span
                      className={`font-display text-lg transition-colors duration-300 xl:text-xl ${
                        isCurrent ? 'text-display' : 'text-muted/70'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  <div
                    className={`overflow-hidden pl-7 transition-all duration-500 ease-settle ${
                      isCurrent ? 'mt-0.5 max-h-14 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <p className="text-xs leading-snug text-muted xl:text-sm">{item.line}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="h-[1px] w-full bg-line">
            <div
              ref={progressBarRef}
              className="h-full origin-left bg-display"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>

        {/* Mobile Bottom Bar */}
        <div
          ref={mobileBarRef}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-6 pt-10 lg:hidden"
          style={{
            background:
              'linear-gradient(0deg, rgb(var(--cy-bg) / 0.96) 55%, transparent 100%)',
          }}
        >
          <div className="mb-3 flex gap-1.5">
            {courtyardData.stages.map((s, idx) => (
              <span
                key={s.number}
                className={`h-[2px] flex-1 transition-colors duration-300 ${
                  idx <= activeStage ? 'bg-display' : 'bg-line'
                }`}
              />
            ))}
          </div>
          <p className="text-label">Stage {stage.number} / 06</p>
          <p key={stage.number} className="animate-roll mt-1 font-display text-2xl text-display">
            {stage.title}
          </p>
          <p className="mt-1 text-sm text-muted">{stage.line}</p>
        </div>
      </section>
    </div>
  );
}
