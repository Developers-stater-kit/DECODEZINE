'use client';

import React, { useRef, useState } from 'react';
import type { ImageAsset } from '@/types/content';
import { Photo } from '@/components/Photo';
import { ensureGsap, gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap';

interface BeforeAfterSliderProps {
  label: string;
  heading: string;
  body: string;
  before: ImageAsset;
  after: ImageAsset;
}

export function BeforeAfterSlider({
  label,
  heading,
  body,
  before,
  after,
}: BeforeAfterSliderProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const sweepProxy = useRef({ pos: 50 });
  const sweepTweenRef = useRef<gsap.core.Tween | gsap.core.Timeline | null>(null);
  const draggingRef = useRef(false);
  const [pos, setPos] = useState(50);

  useGSAP(
    () => {
      if (!wrapRef.current || prefersReducedMotion()) return;
      ensureGsap();

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top 70%',
          once: true,
        },
      });

      tl.to(sweepProxy.current, {
        pos: 82,
        duration: 1.2,
        ease: 'power2.inOut',
        onUpdate: () => setPos(sweepProxy.current.pos),
      }).to(sweepProxy.current, {
        pos: 50,
        duration: 1.2,
        ease: 'power2.inOut',
        onUpdate: () => setPos(sweepProxy.current.pos),
      });

      sweepTweenRef.current = tl;
    },
    { scope: wrapRef },
  );

  const updateFromClientX = (clientX: number) => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const next = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setPos(Math.max(2, Math.min(98, next)));
  };

  const stopSweep = () => {
    if (sweepTweenRef.current) {
      sweepTweenRef.current.kill();
      sweepTweenRef.current = null;
    }
  };

  return (
    <div
      id="transformation"
      ref={wrapRef}
      className="mt-20 grid grid-cols-1 items-center gap-8 border-t border-line pt-16 lg:mt-28 lg:grid-cols-12 lg:gap-10 lg:pt-20"
    >
      <div className="lg:col-span-4">
        <p className="text-label mb-3">{label}</p>
        <h3 className="font-display text-3xl text-display md:text-4xl">{heading}</h3>
        <p className="mt-4 text-sm leading-relaxed text-muted">{body}</p>
      </div>

      <div className="lg:col-span-8">
        <div
          ref={boxRef}
          onPointerDown={(e) => {
            stopSweep();
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          style={{ touchAction: 'pan-y' }}
          className="relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden md:aspect-[16/10]"
        >
          <Photo asset={after} tag="After" className="h-full w-full" />

          <div
            style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
            className="absolute inset-0"
          >
            <Photo asset={before} tag={false} className="h-full w-full" />
            <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-display/15 bg-ground/80 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.18em] text-display backdrop-blur-sm">
              Before
            </span>
          </div>

          {/* 2px Ivory Divider + 56px Handle */}
          <div
            aria-hidden="true"
            style={{ left: `${pos}%` }}
            className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
          >
            <div className="h-full w-[2px] bg-[#F5F0E7]" />
            <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5F0E7]/70 bg-deep/75 text-xs tracking-widest text-[#F5F0E7] backdrop-blur-sm">
              ‹ ›
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <label htmlFor="before-after-range" className="text-caption shrink-0">
            Comparison
          </label>
          <input
            id="before-after-range"
            type="range"
            min={2}
            max={98}
            value={Math.round(pos)}
            onChange={(e) => {
              stopSweep();
              setPos(Number(e.target.value));
            }}
            aria-label="Before and after comparison position"
            className="h-1 min-w-0 flex-1 cursor-pointer accent-display"
          />
          <span className="text-caption w-10 text-right">{Math.round(pos)}%</span>
        </div>
      </div>
    </div>
  );
}
