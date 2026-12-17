'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Project } from '@/types/content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { OrbitIndexSidebar } from '@/components/home/OrbitIndexSidebar';
import { useArchTransition } from '@/components/ArchTransitionProvider';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap';

interface OrbitDesktopProps {
  projects: Project[];
}

function shortestStepAngle(currentRot: number, targetIndex: number): number {
  const targetMod = 90 - targetIndex * 45;
  const delta = ((((targetMod - currentRot) % 360) + 540) % 360) - 180;
  return currentRot + delta;
}

export function OrbitDesktop({ projects }: OrbitDesktopProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const featuredArchRef = useRef<HTMLButtonElement>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rotRef = useRef({ value: 90 });
  const manualOverrideRef = useRef(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startRot: 90,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    moved: false,
  });
  const suppressClickUntil = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [ghostIndex, setGhostIndex] = useState<number | null>(null);
  const { go } = useArchTransition();

  const applyRingTransforms = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const rx = w * 0.42;
    const ry = h * 0.36;
    const cx = w / 2;
    const cy = h * 0.48;
    const rot = rotRef.current.value;

    thumbRefs.current.forEach((btn, i) => {
      if (!btn) return;
      const rad = ((i * 45 + rot) * Math.PI) / 180;
      const x = cx + Math.cos(rad) * rx;
      const y = cy + Math.sin(rad) * ry;
      const d = (Math.sin(rad) + 1) / 2;
      const scale = 0.58 + 0.42 * d;
      const zIndex = Math.round(d < 0.5 ? d * 90 : 110 + d * 90);
      // Dissolve duplicate front thumbnail softly into the center featured arch
      const frontFade = d > 0.88 ? Math.max(0, 1 - (d - 0.88) / 0.1) : 1;

      btn.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
      btn.style.zIndex = String(zIndex);
      btn.style.pointerEvents = frontFade < 0.15 ? 'none' : 'auto';

      const media = btn.querySelector<HTMLElement>('[data-thumb-media]');
      const label = btn.querySelector<HTMLElement>('[data-thumb-label]');
      if (media) media.style.opacity = String((0.42 + 0.58 * d) * frontFade);
      if (label) label.style.opacity = String(Math.max(0, (d - 0.55) / 0.45) * frontFade);
    });
  }, []);

  const goTo = useCallback(
    (index: number, duration = 1.4) => {
      const normalized = ((index % projects.length) + projects.length) % projects.length;
      setActiveIndex(normalized);
      const target = shortestStepAngle(rotRef.current.value, normalized);

      if (prefersReducedMotion()) {
        rotRef.current.value = target;
        applyRingTransforms();
        return;
      }

      manualOverrideRef.current = true;
      gsap.killTweensOf(rotRef.current);
      gsap.to(rotRef.current, {
        value: target,
        duration,
        ease: MOTION.settle,
        onUpdate: applyRingTransforms,
        onComplete: () => {
          manualOverrideRef.current = false;
        },
      });
    },
    [applyRingTransforms, projects.length],
  );

  useEffect(() => {
    applyRingTransforms();
    const ro = new ResizeObserver(applyRingTransforms);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [applyRingTransforms]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion()) return;
      ensureGsap();

      const scrollProxy = { rot: 90 };
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          pin: true,
          start: 'top top',
          end: '+=320%',
          scrub: 1,
          snap: {
            snapTo: 1 / (projects.length - 1),
            duration: { min: 0.25, max: 0.65 },
            delay: 0.1,
            ease: MOTION.settle,
          },
        },
      });

      tl.to(scrollProxy, {
        rot: 90 - (projects.length - 1) * 45,
        ease: 'none',
        onUpdate: () => {
          if (dragRef.current.active || manualOverrideRef.current) return;
          rotRef.current.value = scrollProxy.rot;
          applyRingTransforms();
          const nearest = Math.round((90 - scrollProxy.rot) / 45);
          const idx = ((nearest % projects.length) + projects.length) % projects.length;
          setActiveIndex((prev) => (prev === idx ? prev : idx));
        },
      });

      const thumbs = thumbRefs.current.filter(Boolean) as HTMLElement[];
      if (thumbs.length) {
        gsap.from(thumbs, {
          opacity: 0,
          duration: 0.9,
          stagger: 0.06,
          ease: MOTION.settle,
          scrollTrigger: { trigger: section, start: 'top 70%', once: true },
        });
      }

      return () => {
        tl.kill();
      };
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 6) d.moved = true;

      const now = performance.now();
      const dt = Math.max(8, now - d.lastT);
      d.velocity = (e.clientX - d.lastX) / dt;
      d.lastX = e.clientX;
      d.lastT = now;

      rotRef.current.value = d.startRot - dx * 0.25;
      applyRingTransforms();
    };

    const onUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      if (d.moved) suppressClickUntil.current = performance.now() + 60;

      const fling = Math.max(-90, Math.min(90, d.velocity * 260));
      const nearestStep = Math.round((90 - (rotRef.current.value - fling)) / 45);
      setActiveIndex(((nearestStep % projects.length) + projects.length) % projects.length);

      manualOverrideRef.current = true;
      gsap.to(rotRef.current, {
        value: 90 - nearestStep * 45,
        duration: 0.9,
        ease: MOTION.settle,
        onUpdate: applyRingTransforms,
        onComplete: () => {
          manualOverrideRef.current = false;
        },
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [applyRingTransforms, projects.length]);

  const activeProject = projects[activeIndex];

  return (
    <section
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goTo(activeIndex + 1, 1.1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goTo(activeIndex - 1, 1.1);
        }
      }}
      aria-label="Rooms in orbit — selected projects"
      className="relative hidden lg:flex h-[100svh] min-h-[560px] max-h-[1040px] flex-col justify-between overflow-hidden bg-surface pb-5 pt-[82px] xl:pt-[96px] theme-transition focus-visible:outline-offset-[-4px]"
    >
      <div
        aria-hidden="true"
        className="thread-x pointer-events-none absolute inset-y-0 z-10 w-[1px] bg-thread/30"
      />

      <div className="mx-auto flex w-full max-w-site shrink-0 items-end justify-between px-14">
        <div>
          <p className="text-label mb-1">II — The Rooms · Selected work</p>
          <Lines
            as="h2"
            lines={[{ text: 'Rooms, in orbit.', italicWord: 'in orbit.' }]}
            className="text-[clamp(36px,4.2vw,74px)]"
          />
        </div>
        <p className="text-caption">Drag, scroll or use ← → to turn the ring</p>
      </div>

      <div className="mx-auto grid w-full max-w-site min-h-0 flex-1 grid-cols-12 items-center gap-6 px-14 py-2">
        <OrbitIndexSidebar
          projects={projects}
          activeIndex={activeIndex}
          onSelect={(idx) => goTo(idx)}
          onHover={setGhostIndex}
        />

        <div
          ref={stageRef}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button[data-featured-trigger]')) return;
            gsap.killTweensOf(rotRef.current);
            manualOverrideRef.current = true;
            dragRef.current = {
              active: true,
              startX: e.clientX,
              startRot: rotRef.current.value,
              lastX: e.clientX,
              lastT: performance.now(),
              velocity: 0,
              moved: false,
            };
          }}
          className="relative col-span-9 h-full min-h-[240px] cursor-grab select-none active:cursor-grabbing"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full text-line"
          >
            <ellipse
              cx="500"
              cy="288"
              rx="420"
              ry="216"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </svg>

          <div className="pointer-events-none absolute left-1/2 top-[47%] z-[100] flex h-[70%] max-h-[430px] -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <button
              ref={featuredArchRef}
              type="button"
              data-featured-trigger
              onClick={() => go(`/projects/${activeProject.slug}/`, featuredArchRef.current)}
              aria-label={`Open ${activeProject.title}`}
              className="group pointer-events-auto arch-crop relative block h-full aspect-[3/4.1] overflow-hidden shadow-[0_24px_60px_rgba(41,39,37,0.16)]"
            >
              {projects.map((proj, idx) => {
                const isCurrent = idx === activeIndex;
                const isGhost = ghostIndex !== null && ghostIndex === idx && !isCurrent;
                return (
                  <div
                    key={proj.slug}
                    className="absolute inset-0 transition-all duration-[1200ms] ease-settle"
                    style={{
                      opacity: isCurrent ? 1 : isGhost ? 0.38 : 0,
                      transform: isCurrent ? 'scale(1)' : 'scale(1.06)',
                      zIndex: isCurrent ? 2 : isGhost ? 3 : 1,
                    }}
                  >
                    <Photo
                      asset={proj.cover}
                      arch
                      tag={false}
                      className="h-full w-full"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                  </div>
                );
              })}
            </button>

            <p className="mt-2.5 max-w-[260px] truncate text-center text-[10px] uppercase tracking-[0.2em] text-muted">
              No. {activeProject.number} — {activeProject.type}
            </p>
          </div>

          {projects.map((proj, idx) => (
            <button
              key={proj.slug}
              ref={(el) => {
                thumbRefs.current[idx] = el;
              }}
              type="button"
              aria-label={`${proj.title}, ${proj.type}`}
              onMouseEnter={() => setGhostIndex(idx)}
              onMouseLeave={() => setGhostIndex(null)}
              onClick={() => {
                if (performance.now() < suppressClickUntil.current) return;
                if (idx === activeIndex) {
                  go(`/projects/${proj.slug}/`, featuredArchRef.current);
                } else {
                  goTo(idx);
                }
              }}
              className="group absolute left-0 top-0 w-20 text-left will-change-transform focus-visible:outline-offset-4 xl:w-24"
            >
              <div
                data-thumb-media
                className="aspect-[3/4] w-full overflow-hidden rounded-sm shadow-md transition-transform duration-300 ease-settle group-hover:-translate-y-1.5"
              >
                <Photo asset={proj.thumb} compact tag={false} className="h-full w-full" />
              </div>
              <span
                data-thumb-label
                className="mt-1.5 block truncate text-[10px] uppercase tracking-[0.16em] text-display"
              >
                {proj.number} · {proj.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative z-20 mx-auto flex w-full max-w-site shrink-0 items-center justify-between border-t border-line/80 bg-surface px-14 pt-3 theme-transition">
        <div key={activeProject.slug} className="animate-roll overflow-hidden">
          <p className="font-display text-2xl text-display xl:text-3xl">
            {activeProject.title}{' '}
            <span className="italic text-accent">— {activeProject.type}</span>
          </p>
        </div>

        <div className="flex items-center gap-6">
          <p className="text-caption">
            {activeProject.city} · {activeProject.year} · Placeholder project
          </p>
          <button
            type="button"
            onClick={() => go(`/projects/${activeProject.slug}/`, featuredArchRef.current)}
            className="rounded-full bg-display px-5 py-2 text-[11px] uppercase tracking-[0.18em] text-ground transition-opacity hover:opacity-90"
          >
            View project →
          </button>
        </div>
      </div>
    </section>
  );
}
