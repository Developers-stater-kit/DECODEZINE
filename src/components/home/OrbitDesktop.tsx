'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/types/content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { useArchTransition } from '@/components/ArchTransitionProvider';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap';

interface OrbitDesktopProps {
  projects: Project[];
}

function shortestStepAngle(currentRot: number, targetIndex: number, total: number): number {
  const step = 360 / total;
  const targetMod = 90 - targetIndex * step;
  const delta = ((((targetMod - currentRot) % 360) + 540) % 360) - 180;
  return currentRot + delta;
}

export function OrbitDesktop({ projects }: OrbitDesktopProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const orbitSvgRef = useRef<SVGSVGElement>(null);
  const ellipseRef = useRef<SVGEllipseElement>(null);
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

  const total = projects.length;
  const stepDeg = 360 / total;

  const applyRingTransforms = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const rx = Math.min(w * 0.43, 560);
    const ry = Math.min(h * 0.34, 210);
    const cx = w / 2;
    const cy = h * 0.5;
    const rot = rotRef.current.value;

    // Keep SVG orbital ring crisp & non-stretched at every viewport width
    if (orbitSvgRef.current && ellipseRef.current) {
      orbitSvgRef.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
      ellipseRef.current.setAttribute('cx', String(cx));
      ellipseRef.current.setAttribute('cy', String(cy));
      ellipseRef.current.setAttribute('rx', String(rx));
      ellipseRef.current.setAttribute('ry', String(ry));
    }

    thumbRefs.current.forEach((btn, i) => {
      if (!btn) return;
      const rad = ((i * stepDeg + rot) * Math.PI) / 180;
      const x = cx + Math.cos(rad) * rx;
      const y = cy + Math.sin(rad) * ry;
      // Depth factor: 0 (far back) -> 1 (front center)
      const d = (Math.sin(rad) + 1) / 2;
      const scale = 0.58 + 0.48 * Math.pow(d, 0.92);
      const zIndex = Math.round(d < 0.5 ? d * 90 : 110 + d * 90);
      // Dissolve duplicate front thumbnail seamlessly behind the featured center arch
      const frontFade = d > 0.87 ? Math.max(0, 1 - (d - 0.87) / 0.11) : 1;

      btn.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
      btn.style.zIndex = String(zIndex);
      btn.style.pointerEvents = frontFade < 0.15 ? 'none' : 'auto';

      const media = btn.querySelector<HTMLElement>('[data-thumb-media]');
      if (media) {
        media.style.opacity = String((0.38 + 0.62 * d) * frontFade);
      }
    });
  }, [stepDeg]);

  const goTo = useCallback(
    (index: number, duration = 1.25) => {
      const normalized = ((index % total) + total) % total;
      setActiveIndex(normalized);
      const target = shortestStepAngle(rotRef.current.value, normalized, total);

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
    [applyRingTransforms, total],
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
          end: '+=290%',
          scrub: 0.9,
          snap: {
            snapTo: 1 / (total - 1),
            duration: { min: 0.25, max: 0.6 },
            delay: 0.08,
            ease: MOTION.settle,
          },
        },
      });

      tl.to(scrollProxy, {
        rot: 90 - (total - 1) * stepDeg,
        ease: 'none',
        onUpdate: () => {
          if (dragRef.current.active || manualOverrideRef.current) return;
          rotRef.current.value = scrollProxy.rot;
          applyRingTransforms();
          const nearest = Math.round((90 - scrollProxy.rot) / stepDeg);
          const idx = ((nearest % total) + total) % total;
          setActiveIndex((prev) => (prev === idx ? prev : idx));
        },
      });

      const thumbs = thumbRefs.current.filter(Boolean) as HTMLElement[];
      if (thumbs.length) {
        gsap.from(thumbs, {
          opacity: 0,
          duration: 0.85,
          stagger: 0.05,
          ease: MOTION.settle,
          scrollTrigger: { trigger: section, start: 'top 72%', once: true },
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

      rotRef.current.value = d.startRot - dx * 0.22;
      applyRingTransforms();
    };

    const onUp = () => {
      const d = dragRef.current;
      if (!d.active) return;
      d.active = false;
      if (d.moved) suppressClickUntil.current = performance.now() + 60;

      const fling = Math.max(-90, Math.min(90, d.velocity * 240));
      const nearestStep = Math.round((90 - (rotRef.current.value - fling)) / stepDeg);
      setActiveIndex(((nearestStep % total) + total) % total);

      manualOverrideRef.current = true;
      gsap.to(rotRef.current, {
        value: 90 - nearestStep * stepDeg,
        duration: 0.85,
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
  }, [applyRingTransforms, stepDeg, total]);

  const activeProject = projects[activeIndex];

  return (
    <section
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          goTo(activeIndex + 1, 1.05);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goTo(activeIndex - 1, 1.05);
        }
      }}
      aria-label="Rooms in orbit — selected projects"
      className="relative hidden lg:flex h-[100svh] min-h-[600px] max-h-[1040px] flex-col justify-between overflow-hidden bg-surface pb-6 pt-[84px] xl:pt-[96px] theme-transition focus-visible:outline-offset-[-4px]"
    >
      <div
        aria-hidden="true"
        className="thread-x pointer-events-none absolute inset-y-0 z-10 w-[1px] bg-thread/25"
      />

      {/* Quiet top bar */}
      <div className="mx-auto flex w-full max-w-site shrink-0 items-end justify-between px-10 xl:px-14">
        <div>
          <p className="text-label mb-1">II · Selected work</p>
          <Lines
            as="h2"
            lines={[{ text: 'Rooms, in orbit.', italicWord: 'in orbit.' }]}
            className="text-[clamp(34px,3.6vw,58px)]"
          />
        </div>

        <Link
          href="/work/"
          className="nav-link-underline text-[11px] font-medium uppercase tracking-[0.14em] text-display"
        >
          All work →
        </Link>
      </div>

      {/* Full-width uncluttered orbit stage */}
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
        className="relative mx-auto w-full max-w-site min-h-[300px] flex-1 cursor-grab select-none active:cursor-grabbing"
      >
        {/* Subtle center atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[72%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[var(--lamp-opacity)]"
          style={{
            background:
              'radial-gradient(closest-side, rgb(var(--beige-light) / 0.1), rgb(var(--beige-mid) / 0.03) 55%, transparent 100%)',
          }}
        />

        {/* Crisp orbital ellipse path (pixel-synced viewBox) */}
        <svg
          ref={orbitSvgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full text-thread/25"
        >
          <ellipse
            ref={ellipseRef}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
        </svg>

        {/* Enlarged center featured arch */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[100] flex h-[80%] max-h-[470px] -translate-x-1/2 -translate-y-1/2 items-center justify-center">
          <button
            ref={featuredArchRef}
            type="button"
            data-featured-trigger
            data-cursor="expand"
            onClick={() => go(`/projects/${activeProject.slug}/`, featuredArchRef.current)}
            aria-label={`Open ${activeProject.title}`}
            className="group pointer-events-auto arch-crop relative block h-full aspect-[3/4] overflow-hidden ring-1 ring-beige-light/25 shadow-[0_32px_70px_-16px_rgba(20,16,13,0.42)] transition-shadow duration-500 ease-settle hover:ring-beige-light/70"
          >
            {projects.map((proj, idx) => {
              const isCurrent = idx === activeIndex;
              const isGhost = ghostIndex !== null && ghostIndex === idx && !isCurrent;
              return (
                <div
                  key={proj.slug}
                  className="absolute inset-0 transition-all duration-[1100ms] ease-settle"
                  style={{
                    opacity: isCurrent ? 1 : isGhost ? 0.35 : 0,
                    transform: isCurrent ? 'scale(1)' : 'scale(1.05)',
                    zIndex: isCurrent ? 2 : isGhost ? 3 : 1,
                  }}
                >
                  <Photo
                    asset={proj.cover}
                    arch
                    tag={false}
                    className="h-full w-full"
                    imgClassName="group-hover:scale-[1.035]"
                  />
                </div>
              );
            })}
          </button>
        </div>

        {/* Pure photo orbiting cards (no crowded floating labels) */}
        {projects.map((proj, idx) => (
          <button
            key={proj.slug}
            ref={(el) => {
              thumbRefs.current[idx] = el;
            }}
            type="button"
            data-cursor="expand"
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
            className="group absolute left-0 top-0 w-24 will-change-transform focus-visible:outline-offset-4 lg:w-28 xl:w-32"
          >
            <div
              data-thumb-media
              className="relative aspect-[3/4] w-full overflow-hidden rounded-md ring-1 ring-line/60 shadow-[0_14px_30px_-10px_rgba(20,16,13,0.38)] transition-[transform,border-radius,box-shadow] duration-500 ease-settle group-hover:-translate-y-2 group-hover:rounded-xl group-hover:ring-[1.5px] group-hover:ring-beige-light/85"
            >
              <Photo
                asset={proj.thumb}
                compact
                tag={false}
                className="h-full w-full"
                imgClassName="group-hover:scale-[1.06]"
              />
            </div>
          </button>
        ))}
      </div>

      {/* Single calm footer strip */}
      <div className="relative z-20 mx-auto flex w-full max-w-site shrink-0 items-center justify-between gap-6 border-t border-line/70 px-10 pt-4 xl:px-14">
        <div key={activeProject.slug} className="animate-roll min-w-0 overflow-hidden">
          <p className="truncate font-display text-2xl text-display xl:text-[28px]">
            {activeProject.title}{' '}
            <span className="italic text-accent">{activeProject.type}</span>
          </p>
          <p className="text-caption mt-0.5">
            {activeProject.city} · {activeProject.year}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-5">
          <div className="hidden items-center gap-3 xl:flex">
            <span className="font-display text-lg leading-none text-display">
              {activeProject.number}{' '}
              <span className="text-sm text-muted">/ {String(total).padStart(2, '0')}</span>
            </span>
            <div className="h-[1.5px] w-20 bg-line">
              <div
                className="h-full origin-left bg-accent transition-transform duration-[650ms] ease-settle"
                style={{ transform: `scaleX(${(activeIndex + 1) / total})` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => goTo(activeIndex - 1, 1.05)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-xs text-display transition-colors hover:border-accent hover:text-accent"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => goTo(activeIndex + 1, 1.05)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-xs text-display transition-colors hover:border-accent hover:text-accent"
            >
              →
            </button>
          </div>

          <button
            type="button"
            onClick={() => go(`/projects/${activeProject.slug}/`, featuredArchRef.current)}
            className="rounded-full bg-display px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ground transition-opacity hover:opacity-90"
          >
            View project →
          </button>
        </div>
      </div>
    </section>
  );
}
