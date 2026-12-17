'use client';

import React, { useRef, useState } from 'react';
import { projectsData, siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { useReveals } from '@/components/Reveal';
import { useArchTransition } from '@/components/ArchTransitionProvider';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap';

export function WorkList() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<((value: number) => void) | null>(null);
  const quickYRef = useRef<((value: number) => void) | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { go } = useArchTransition();

  useReveals(scopeRef);

  useGSAP(
    () => {
      if (!previewRef.current || prefersReducedMotion()) return;
      ensureGsap();
      quickXRef.current = gsap.quickTo(previewRef.current, 'x', {
        duration: 0.6,
        ease: MOTION.settle,
      });
      quickYRef.current = gsap.quickTo(previewRef.current, 'y', {
        duration: 0.6,
        ease: MOTION.settle,
      });
    },
    { scope: scopeRef },
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (quickXRef.current && quickYRef.current) {
      quickXRef.current(e.clientX + 32);
      quickYRef.current(e.clientY - 140);
    }
  };

  return (
    <div
      ref={scopeRef}
      onMouseMove={handleMouseMove}
      className="mx-auto max-w-site px-5 pb-28 pt-32 md:px-10 md:pt-40 lg:px-14"
    >
      <div className="mb-14 max-w-4xl">
        <p className="text-label mb-4">Selected Index</p>
        <Lines
          as="h1"
          lines={[{ text: 'The rooms, one by one.', italicWord: 'one by one.' }]}
          className="text-[clamp(48px,7vw,108px)]"
        />
        <p className="mt-6 max-w-xl text-sm text-muted">{siteData.brand.sampleNotice}</p>
      </div>

      <ul className="divide-y divide-line border-y border-line">
        {projectsData.map((project, idx) => (
          <li key={project.slug}>
            <button
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={(e) => {
                const thumbEl = e.currentTarget.querySelector<HTMLElement>('[data-row-arch]');
                go(`/projects/${project.slug}/`, thumbEl ?? previewRef.current ?? e.currentTarget);
              }}
              className="group flex w-full flex-col gap-4 py-7 text-left md:flex-row md:items-center md:justify-between md:py-9"
            >
              <div className="flex min-w-0 items-baseline gap-5 md:gap-8">
                <span className="font-display text-sm italic text-accent">{project.number}</span>
                <span className="font-display text-[clamp(30px,4vw,56px)] leading-none text-display transition-transform duration-500 ease-settle group-hover:translate-x-3">
                  {project.title}{' '}
                  <em className="italic text-accent">— {project.type}</em>
                </span>
              </div>

              <div className="flex items-center justify-between gap-6 pl-9 md:pl-0">
                <div className="flex items-center gap-4">
                  <span className="text-caption">
                    {project.city} · {project.year}
                  </span>
                  {project.placeholder && (
                    <span className="rounded-full border border-line px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-muted">
                      Placeholder
                    </span>
                  )}
                </div>

                <div data-row-arch className="w-16 shrink-0 md:hidden">
                  <Photo
                    asset={project.thumb}
                    arch
                    compact
                    tag={false}
                    className="aspect-[3/4] w-full"
                  />
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {/* Desktop cursor-following arch preview */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-40 hidden w-56 transition-opacity duration-300 lg:block ${
          hoveredIdx !== null ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="arch-crop relative aspect-[3/4] w-full overflow-hidden shadow-[0_24px_60px_rgba(41,39,37,0.22)]">
          {projectsData.map((project, idx) => (
            <div
              key={project.slug}
              className="absolute inset-0 transition-opacity duration-500 ease-settle"
              style={{ opacity: hoveredIdx === idx ? 1 : 0 }}
            >
              <Photo asset={project.cover} arch compact tag={false} className="h-full w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
