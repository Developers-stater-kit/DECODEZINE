import React from 'react';
import { courtyardData } from '@/utils/data-content';
import { Lines } from '@/components/Lines';
import { Photo } from '@/components/Photo';

const STAGE_SVGS = [
  // 01 Plinth
  <svg key="01" viewBox="0 0 160 110" className="h-24 w-full text-display" fill="none" stroke="currentColor" strokeWidth="1.2">
    <polygon points="80,26 138,54 80,82 22,54" />
    <polyline points="22,54 22,68 80,96 138,68 138,54" />
    <line x1="80" y1="82" x2="80" y2="96" />
  </svg>,
  // 02 Walls & columns
  <svg key="02" viewBox="0 0 160 110" className="h-24 w-full text-display" fill="none" stroke="currentColor" strokeWidth="1.2">
    <polygon points="80,34 132,60 80,86 28,60" />
    <polyline points="28,60 28,28 80,10 132,36 132,60" />
    <line x1="80" y1="10" x2="80" y2="42" />
    <line x1="60" y1="48" x2="60" y2="72" />
    <line x1="100" y1="48" x2="100" y2="72" />
  </svg>,
  // 03 Arches & courtyard
  <svg key="03" viewBox="0 0 160 110" className="h-24 w-full text-display" fill="none" stroke="currentColor" strokeWidth="1.2">
    <rect x="28" y="22" width="104" height="68" />
    <path d="M46 90 V54 A12 12 0 0 1 70 54 V90" />
    <path d="M90 90 V54 A12 12 0 0 1 114 54 V90" />
  </svg>,
  // 04 Jaali & light
  <svg key="04" viewBox="0 0 160 110" className="h-24 w-full text-display" fill="none" stroke="currentColor" strokeWidth="1.2">
    <rect x="34" y="18" width="92" height="74" />
    <path d="M34 36 L126 36 M34 55 L126 55 M34 74 L126 74" />
    <path d="M57 18 L57 92 M80 18 L80 92 M103 18 L103 92" />
  </svg>,
  // 05 Furniture & material
  <svg key="05" viewBox="0 0 160 110" className="h-24 w-full text-display" fill="none" stroke="currentColor" strokeWidth="1.2">
    <rect x="34" y="54" width="62" height="22" />
    <rect x="34" y="42" width="62" height="12" />
    <ellipse cx="118" cy="74" rx="14" ry="8" />
    <line x1="118" y1="66" x2="118" y2="28" />
  </svg>,
  // 06 Into the room
  <svg key="06" viewBox="0 0 160 110" className="h-24 w-full text-display" fill="none" stroke="currentColor" strokeWidth="1.2">
    <path d="M48 92 V50 A32 32 0 0 1 112 50 V92 Z" />
    <line x1="24" y1="92" x2="136" y2="92" />
  </svg>,
];

export function CourtyardFallback() {
  return (
    <section className="relative bg-cy-bg px-5 py-20 md:px-10 lg:px-14 theme-transition">
      <div
        aria-hidden="true"
        className="thread-x pointer-events-none absolute inset-y-0 z-10 w-[1px] bg-thread/35"
      />
      <div className="mx-auto max-w-site">
        <p className="text-label mb-3">{courtyardData.label}</p>
        <Lines
          as="h2"
          lines={[
            {
              text: `${courtyardData.headlineBefore}${courtyardData.headlineItalic}${courtyardData.headlineAfter}`,
              italicWord: courtyardData.headlineItalic,
            },
          ]}
          className="mb-12 text-[clamp(42px,6vw,88px)]"
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courtyardData.stages.map((stage, idx) => (
            <div key={stage.number} className="border border-line/70 bg-ground/60 p-6">
              {STAGE_SVGS[idx]}
              <p className="mt-4 text-label">
                {stage.number} · {stage.title}
              </p>
              <p className="mt-2 text-sm text-muted">{stage.line}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 aspect-[16/9] w-full overflow-hidden">
          <Photo asset={courtyardData.finalAsset} className="h-full w-full" />
        </div>
      </div>
    </section>
  );
}
