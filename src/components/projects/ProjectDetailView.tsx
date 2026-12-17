'use client';

import React, { useRef } from 'react';
import type { Project } from '@/types/content';
import { getMaterialsByIds, getNextProject, siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { useReveals } from '@/components/Reveal';
import { useArchTransition } from '@/components/ArchTransitionProvider';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap';

interface ProjectDetailViewProps {
  project: Project;
}

export function ProjectDetailView({ project }: ProjectDetailViewProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const nextArchRef = useRef<HTMLDivElement>(null);
  const { go } = useArchTransition();

  useReveals(scopeRef);

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root || prefersReducedMotion()) return;
      ensureGsap();

      const h1Spans = root.querySelectorAll('.project-h1 .line-mask > span');
      if (h1Spans.length) {
        gsap.fromTo(
          h1Spans,
          { yPercent: 110 },
          { yPercent: 0, duration: MOTION.revealDur, stagger: 0.08, delay: 0.35, ease: MOTION.settle },
        );
      }

      if (coverRef.current) {
        const img = coverRef.current.querySelector('img');
        gsap.fromTo(
          coverRef.current,
          { clipPath: 'inset(0 18% 0 18% round 999px 999px 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0% round 480px 480px 0 0)',
            duration: MOTION.cinematicDur,
            ease: MOTION.reveal,
          },
        );
        if (img) {
          gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.8, ease: MOTION.settle });
        }
      }
    },
    { scope: scopeRef },
  );

  const materials = getMaterialsByIds(project.materials);
  const nextProject = getNextProject(project.slug);
  const [g0, g1, g2, g3, g4] = project.gallery;

  return (
    <div ref={scopeRef} className="pb-28 pt-28 md:pt-36">
      {/* Cover */}
      <header className="mx-auto max-w-site px-5 md:px-10 lg:px-14">
        <p className="text-label mb-4">
          No. {project.number} — {project.type}
        </p>

        <div className="project-h1">
          <Lines
            as="h1"
            reveal={false}
            lines={[
              { text: project.title },
              { text: `${project.city}, ${project.year}`, italicWord: project.city },
            ]}
            className="text-[clamp(48px,7.2vw,112px)]"
          />
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-line py-6 md:grid-cols-4">
          <div>
            <dt className="text-caption">Location</dt>
            <dd className="mt-1 font-display text-xl text-display">{project.city}</dd>
          </div>
          <div>
            <dt className="text-caption">Year</dt>
            <dd className="mt-1 font-display text-xl text-display">{project.year}</dd>
          </div>
          <div>
            <dt className="text-caption">Area</dt>
            <dd className="mt-1 font-display text-xl text-display">{project.area}</dd>
          </div>
          <div>
            <dt className="text-caption">Scope</dt>
            <dd className="mt-1 text-sm text-ink/85">{project.scope.join(' · ')}</dd>
          </div>
        </dl>

        <div
          ref={coverRef}
          className="mt-12 aspect-[16/10] w-full overflow-hidden rounded-t-[240px] md:rounded-t-[480px]"
        >
          <Photo asset={project.cover} priority className="h-full w-full" />
        </div>
      </header>

      {/* Editorial Spread */}
      <section className="mx-auto mt-20 max-w-site px-5 md:px-10 lg:mt-28 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <p className="font-display text-3xl leading-snug text-display md:text-4xl lg:col-span-5">
            {project.summary}
          </p>
          {g0 && (
            <div data-reveal="mask" className="lg:col-span-7">
              <Photo asset={g0} className="aspect-[16/10] w-full" />
            </div>
          )}
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-line pt-12 md:grid-cols-3">
          {project.story.map((block) => (
            <div key={block.heading}>
              <p className="text-label mb-3">{block.heading}</p>
              <p className="text-base leading-relaxed text-muted">{block.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scattered Gallery */}
      <section className="mx-auto mt-20 max-w-site px-5 md:px-10 lg:mt-28 lg:px-14">
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          {g1 && (
            <div data-speed="0.94" className="md:col-span-5">
              <Photo asset={g1} className="aspect-[4/5] w-full" />
            </div>
          )}
          {g2 && (
            <div data-speed="1.06" className="md:col-span-4 md:mt-20 md:-rotate-3">
              <Photo asset={g2} className="aspect-square w-full shadow-lg" />
            </div>
          )}
          <div className="md:col-span-3 md:mt-10">
            <p className="font-display text-3xl leading-snug text-display">
              One object made by <em className="italic text-accent">hand</em> in every room.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          {g3 && (
            <div data-speed="0.96" className="md:col-span-4 md:col-start-2 md:rotate-2">
              <Photo asset={g3} className="aspect-[3/4] w-full shadow-md" />
            </div>
          )}
          {g4 && (
            <div data-speed="1.05" className="md:col-span-6 md:col-start-7">
              <Photo asset={g4} className="aspect-[16/10] w-full" />
            </div>
          )}
        </div>
      </section>

      {/* Materials in this home */}
      <section className="mx-auto mt-20 max-w-site border-t border-line px-5 pt-16 md:px-10 lg:mt-28 lg:px-14">
        <p className="text-label mb-8">Materials in this home</p>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {materials.map((mat) => (
            <div key={mat.id}>
              <div
                style={{ backgroundColor: mat.swatch }}
                className="arch-crop aspect-[3/4] w-full border border-display/10"
              />
              <p className="mt-3 font-display text-xl text-display">{mat.name}</p>
              <p className="mt-1 text-xs text-muted">{mat.finish}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Next Room */}
      <section className="mx-auto mt-20 max-w-site border-t border-line px-5 pt-16 md:px-10 lg:mt-28 lg:px-14">
        <p className="text-label mb-4">Next room</p>
        <button
          type="button"
          onClick={() => go(`/projects/${nextProject.slug}/`, nextArchRef.current)}
          className="group flex w-full flex-col items-start justify-between gap-8 text-left md:flex-row md:items-center"
        >
          <div>
            <p className="font-display text-[clamp(38px,5.6vw,78px)] leading-none text-display transition-transform duration-500 ease-settle group-hover:translate-x-3">
              {nextProject.title}{' '}
              <em className="italic text-accent">— {nextProject.type}</em> →
            </p>
            <p className="text-caption mt-3">
              No. {nextProject.number} · {nextProject.city}
            </p>
          </div>

          <div ref={nextArchRef} className="w-36 shrink-0 md:w-44">
            <Photo
              asset={nextProject.thumb}
              arch
              compact
              tag={false}
              className="aspect-[3/4] w-full"
            />
          </div>
        </button>
      </section>

      {/* Fixed Bottom Notice while placeholder */}
      {project.placeholder && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2.5rem)] max-w-2xl -translate-x-1/2 rounded-full border border-line bg-ground/90 px-5 py-2.5 text-center text-xs text-muted shadow-lg backdrop-blur-md">
          {siteData.brand.projectNotice}
        </div>
      )}
    </div>
  );
}
