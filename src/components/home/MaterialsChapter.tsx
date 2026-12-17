'use client';

import React, { useState } from 'react';
import { materialsData, siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { BeforeAfterSlider } from '@/components/home/BeforeAfterSlider';

export function MaterialsChapter() {
  const [selectedId, setSelectedId] = useState(materialsData[0].id);
  const activeMaterial =
    materialsData.find((m) => m.id === selectedId) ?? materialsData[0];

  const { materialsSection } = siteData;
  const { collage, beforeAfter } = materialsSection;

  return (
    <section
      id="materials"
      data-chapter="materials"
      className="mx-auto max-w-site px-5 py-24 md:px-10 md:py-32 lg:px-14"
    >
      {/* 1. Scattered Collage — Desktop */}
      <div className="hidden lg:block relative h-[1060px]">
        <div className="max-w-xl">
          <p className="text-label mb-4">{materialsSection.label}</p>
          <Lines
            as="h2"
            lines={[
              { text: materialsSection.headlineLines[0] },
              { text: materialsSection.headlineLines[1], italicWord: 'hand.' },
            ]}
            className="text-[clamp(110px,10.5vw,152px)]"
          />
        </div>

        {/* Artisan hands: 4/5, left 4%, top 380, speed 0.94 */}
        <figure
          data-speed="0.94"
          className="absolute left-[4%] top-[380px] w-[26%]"
        >
          <div data-reveal="mask">
            <Photo asset={collage.hands} className="aspect-[4/5] w-full" />
          </div>
          <figcaption className="text-caption mt-3">{collage.hands.brief}</figcaption>
        </figure>

        {/* Sandstone sample: square, -4deg, left 39%, top 250, speed 1.08 */}
        <figure
          data-speed="1.08"
          className="absolute left-[39%] top-[250px] w-[21%] -rotate-[4deg]"
        >
          <div className="shadow-[0_20px_50px_rgba(41,39,37,0.16)]">
            <Photo asset={collage.sandstone} compact className="aspect-square w-full" />
          </div>
          <figcaption className="text-caption mt-3">{collage.sandstone.brief}</figcaption>
        </figure>

        {/* Jaali light: 3/4, right 0, top 40, speed 0.96 */}
        <figure
          data-speed="0.96"
          className="absolute right-0 top-[40px] w-[29%]"
        >
          <div data-reveal="mask" data-delay="0.12">
            <Photo asset={collage.jaali} className="aspect-[3/4] w-full" />
          </div>
          <figcaption className="text-caption mt-3">{collage.jaali.brief}</figcaption>
        </figure>

        {/* Copy paragraph in middle */}
        <p
          data-reveal="fade"
          className="absolute left-[39%] top-[595px] max-w-sm text-[17px] leading-relaxed text-muted"
        >
          {materialsSection.intro}
        </p>

        {/* Handloom sample: +5deg, right 4%, top 760, speed 1.1 */}
        <figure
          data-speed="1.1"
          className="absolute right-[4%] top-[760px] w-[21%] rotate-[5deg]"
        >
          <div className="shadow-[0_18px_44px_rgba(41,39,37,0.14)]">
            <Photo asset={collage.handloom} compact className="aspect-[4/3] w-full" />
          </div>
          <figcaption className="text-caption mt-3">{collage.handloom.brief}</figcaption>
        </figure>
      </div>

      {/* 1b. Offset 6-col Collage — Mobile & Tablet */}
      <div className="lg:hidden">
        <p className="text-label mb-3">{materialsSection.label}</p>
        <Lines
          as="h2"
          lines={[
            { text: materialsSection.headlineLines[0] },
            { text: materialsSection.headlineLines[1], italicWord: 'hand.' },
          ]}
          className="mb-8 text-[clamp(56px,15vw,92px)]"
        />

        <div className="grid grid-cols-6 items-start gap-3">
          <figure className="col-span-4">
            <Photo asset={collage.hands} className="aspect-[4/5] w-full" />
            <figcaption className="text-caption mt-2">{collage.hands.brief}</figcaption>
          </figure>
          <figure className="col-span-2 mt-10 rotate-3">
            <Photo asset={collage.sandstone} compact className="aspect-square w-full shadow-md" />
          </figure>

          <p className="col-span-5 col-start-2 my-6 text-base leading-relaxed text-muted">
            {materialsSection.intro}
          </p>

          <figure className="col-span-3">
            <Photo asset={collage.jaali} className="aspect-[3/4] w-full" />
            <figcaption className="text-caption mt-2">{collage.jaali.brief}</figcaption>
          </figure>
          <figure className="col-span-3 mt-10">
            <Photo asset={collage.handloom} compact className="aspect-[4/3] w-full" />
            <figcaption className="text-caption mt-2">{collage.handloom.brief}</figcaption>
          </figure>
        </div>
      </div>

      {/* 2. Material Library */}
      <div className="mt-20 grid grid-cols-1 items-stretch gap-8 border-t border-line pt-16 lg:mt-24 lg:grid-cols-12 lg:gap-10 lg:pt-20">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface lg:col-span-7">
          {materialsData.map((item) => {
            const isActive = item.id === activeMaterial.id;
            return (
              <div
                key={item.id}
                className="absolute inset-0 transition-all duration-[1200ms] ease-settle"
                style={{
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'scale(1)' : 'scale(1.06)',
                  zIndex: isActive ? 2 : 1,
                }}
              >
                <Photo asset={item.asset} tag={false} className="h-full w-full" />
              </div>
            );
          })}
          <div className="absolute bottom-4 left-4 z-10 bg-ground/95 px-4 py-2 backdrop-blur-sm theme-transition">
            <p className="font-display text-xl text-display">{activeMaterial.name}</p>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-surface p-6 md:p-8 lg:col-span-5 theme-transition">
          <div>
            <p className="text-label">
              Material library · {activeMaterial.number} / 0{materialsData.length}
            </p>
            <div key={activeMaterial.id} className="animate-roll mt-4 overflow-hidden">
              <h3 className="font-display text-4xl text-display md:text-5xl">
                {activeMaterial.name}
              </h3>
            </div>
            <p className="mt-4 text-base leading-relaxed text-ink/85">
              {activeMaterial.note}
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted">
              Finish — {activeMaterial.finish}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Material swatches"
            className="mt-8 grid grid-cols-6 gap-2.5 sm:gap-3"
          >
            {materialsData.map((item) => {
              const selected = item.id === activeMaterial.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={item.name}
                  onClick={() => setSelectedId(item.id)}
                  style={{ backgroundColor: item.swatch }}
                  className={`aspect-square w-full transition-transform duration-300 ease-settle hover:-translate-y-1 ${
                    item.shape === 'arch' ? 'arch-crop' : 'rounded-sm'
                  } ${
                    selected
                      ? 'outline outline-2 outline-display outline-offset-4'
                      : 'border border-display/15'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Before / After */}
      <BeforeAfterSlider
        label={beforeAfter.label}
        heading={beforeAfter.heading}
        body={beforeAfter.body}
        before={beforeAfter.before}
        after={beforeAfter.after}
      />
    </section>
  );
}
