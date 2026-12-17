'use client';

import React from 'react';
import Link from 'next/link';
import type { Project } from '@/types/content';

interface OrbitIndexSidebarProps {
  projects: Project[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
}

export function OrbitIndexSidebar({
  projects,
  activeIndex,
  onSelect,
  onHover,
}: OrbitIndexSidebarProps) {
  const activeProject = projects[activeIndex];

  return (
    <div className="col-span-3 flex h-full min-h-0 flex-col justify-between overflow-hidden py-1">
      <ul className="space-y-0.5 overflow-hidden pr-1 xl:space-y-1" aria-label="Project index">
        {projects.map((proj, idx) => {
          const isActive = idx === activeIndex;
          return (
            <li key={proj.slug}>
              <button
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onMouseEnter={() => onHover(idx)}
                onMouseLeave={() => onHover(null)}
                onClick={() => onSelect(idx)}
                className={`flex w-full items-baseline gap-2.5 py-0.5 text-left transition-colors duration-300 ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                <span
                  className={`shrink-0 text-[11px] font-medium tracking-[0.12em] ${
                    isActive ? 'text-accent' : 'text-muted'
                  }`}
                >
                  {proj.number}
                </span>
                <span className="truncate font-display text-[15px] leading-snug xl:text-lg">
                  {proj.title}{' '}
                  <span className="font-sans text-[11px] text-muted">— {proj.type}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 shrink-0 space-y-2.5 pt-2">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-2xl leading-none text-display xl:text-3xl">
            {activeProject.number}{' '}
            <span className="text-base text-muted">/ 0{projects.length}</span>
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => onSelect(activeIndex - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-xs text-display transition-colors hover:border-display"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => onSelect(activeIndex + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-xs text-display transition-colors hover:border-display"
            >
              →
            </button>
          </div>
        </div>

        <div className="h-[2px] w-full bg-line">
          <div
            className="h-full origin-left bg-display transition-transform duration-[700ms] ease-settle"
            style={{ transform: `scaleX(${(activeIndex + 1) / projects.length})` }}
          />
        </div>

        <Link
          href="/work/"
          className="nav-link-underline inline-block text-[11px] uppercase tracking-[0.2em] text-display"
        >
          All work →
        </Link>
      </div>
    </div>
  );
}
