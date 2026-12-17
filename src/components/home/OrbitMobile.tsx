'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/types/content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { useArchTransition } from '@/components/ArchTransitionProvider';
import { gsap, MOTION } from '@/lib/gsap';

interface OrbitMobileProps {
  projects: Project[];
}

export function OrbitMobile({ projects }: OrbitMobileProps) {
  const dialRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rotRef = useRef({ value: 0 });
  const dragRef = useRef({ active: false, startX: 0, startRot: 0, moved: false });
  const [activeIndex, setActiveIndex] = useState(0);
  const { go } = useArchTransition();

  const stepDeg = 26;
  const minRot = -(projects.length - 1) * stepDeg;
  const maxRot = 0;

  const applyArc = useCallback(() => {
    const dial = dialRef.current;
    if (!dial) return;
    const w = dial.clientWidth;
    const radius = Math.max(300, w * 1.05);
    const cx = w / 2;
    const cy = radius + 24;
    const rot = rotRef.current.value;

    thumbRefs.current.forEach((btn, i) => {
      if (!btn) return;
      const offsetDeg = i * stepDeg + rot;
      const angleDeg = -90 + offsetDeg;
      const rad = (angleDeg * Math.PI) / 180;
      const x = cx + Math.cos(rad) * radius;
      const y = cy + Math.sin(rad) * radius;
      const absOff = Math.abs(offsetDeg);
      const scale = Math.max(0.55, 1 - Math.min(absOff, 60) / 170);
      const opacity = Math.max(0, 1 - absOff / 85);

      btn.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
      btn.style.opacity = String(opacity);
      btn.style.zIndex = String(Math.round(50 - absOff));
      btn.style.pointerEvents = opacity < 0.15 ? 'none' : 'auto';
    });
  }, []);

  const selectIndex = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(projects.length - 1, idx));
      setActiveIndex(clamped);
      gsap.killTweensOf(rotRef.current);
      gsap.to(rotRef.current, {
        value: -clamped * stepDeg,
        duration: 0.9,
        ease: MOTION.settle,
        onUpdate: applyArc,
      });
    },
    [applyArc, projects.length],
  );

  useEffect(() => {
    applyArc();
    const ro = new ResizeObserver(applyArc);
    if (dialRef.current) ro.observe(dialRef.current);
    return () => ro.disconnect();
  }, [applyArc]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    gsap.killTweensOf(rotRef.current);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startRot: rotRef.current.value,
      moved: false,
    };
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 6) d.moved = true;

      let next = d.startRot + dx * 0.22;
      if (next > maxRot) next = maxRot + (next - maxRot) * 0.35;
      if (next < minRot) next = minRot + (next - minRot) * 0.35;
      rotRef.current.value = next;
      applyArc();
    };

    const onUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      const nearest = Math.round(-rotRef.current.value / stepDeg);
      selectIndex(nearest);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [applyArc, maxRot, minRot, selectIndex]);

  const active = projects[activeIndex];

  return (
    <section
      aria-label="Rooms in orbit — selected projects"
      className="relative bg-surface px-5 py-16 md:px-10 md:py-20 lg:hidden theme-transition"
    >
      <div
        aria-hidden="true"
        className="thread-x pointer-events-none absolute inset-y-0 z-10 w-[1px] bg-thread/30"
      />

      <p className="text-label mb-3">II — The Rooms · Selected work</p>
      <Lines
        as="h2"
        lines={[{ text: 'Rooms, in orbit.', italicWord: 'in orbit.' }]}
        className="mb-8 text-[clamp(42px,11vw,64px)]"
      />

      {/* Featured arch + oversized numeral */}
      <div className="relative mx-auto w-[82%] max-w-[360px]">
        <div
          ref={archRef}
          onClick={() => go(`/projects/${active.slug}/`, archRef.current)}
          className="arch-crop aspect-[3/4] w-full cursor-pointer overflow-hidden shadow-lg"
        >
          <Photo asset={active.cover} arch tag={false} className="h-full w-full" />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-6 font-display text-[88px] leading-none text-display/25"
        >
          {active.number}
        </span>
      </div>

      {/* Arc dial */}
      <div
        ref={dialRef}
        onPointerDown={onPointerDown}
        style={{ touchAction: 'pan-y' }}
        className="relative mt-8 h-32 w-full overflow-hidden select-none"
      >
        {projects.map((proj, idx) => (
          <button
            key={proj.slug}
            ref={(el) => {
              thumbRefs.current[idx] = el;
            }}
            type="button"
            aria-label={`${proj.title}, ${proj.type}`}
            onClick={() => {
              if (dragRef.current.moved) return;
              if (idx === activeIndex) {
                go(`/projects/${proj.slug}/`, archRef.current);
              } else {
                selectIndex(idx);
              }
            }}
            className="absolute left-0 top-0 w-16 overflow-hidden rounded-sm shadow"
          >
            <Photo asset={proj.thumb} compact tag={false} className="aspect-[3/4] w-full" />
          </button>
        ))}
      </div>

      <p className="mt-2 text-center text-caption">Swipe to turn · tap to open</p>

      <div className="mt-6 border-t border-line pt-5">
        <div key={active.slug} className="animate-roll">
          <p className="font-display text-3xl text-display">
            {active.title} <span className="italic text-accent">— {active.type}</span>
          </p>
        </div>
        <p className="mt-1 text-caption">
          {active.city} · {active.year} · Placeholder project
        </p>

        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => selectIndex(activeIndex - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-display"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => selectIndex(activeIndex + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-display"
            >
              →
            </button>
          </div>
          <Link
            href="/work/"
            className="nav-link-underline text-xs uppercase tracking-[0.18em] text-display"
          >
            All work →
          </Link>
        </div>
      </div>
    </section>
  );
}
