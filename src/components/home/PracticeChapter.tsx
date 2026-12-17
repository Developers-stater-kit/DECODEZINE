'use client';

import React from 'react';
import Link from 'next/link';
import { servicesData, siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import type { Service } from '@/types/content';

function ServiceCopyBody({ service, dark = false }: { service: Service; dark?: boolean }) {
  return (
    <>
      <p className={`text-label mb-2 ${dark ? '!text-sandstone' : ''}`}>{service.number}</p>
      <h3 className={`font-display text-xl leading-tight xl:text-[26px] ${dark ? 'text-[#F5F0E7]' : 'text-display'}`}>
        {service.title}
      </h3>
      <p className={`mt-1.5 text-xs ${dark ? 'text-[#F5F0E7]/75' : 'text-muted'}`}>
        {service.shortNote}
      </p>
      <div className="overflow-hidden transition-all duration-500 ease-settle lg:max-h-0 lg:opacity-0 lg:group-hover:max-h-32 lg:group-hover:opacity-100 lg:group-focus-within:max-h-32 lg:group-focus-within:opacity-100">
        <p className={`mt-3 text-sm leading-relaxed ${dark ? 'text-[#F5F0E7]/85' : 'text-ink/85'}`}>
          {service.description}
        </p>
      </div>
    </>
  );
}

export function PracticeChapter() {
  const [s01, s02, s03, s04, s05, s06] = servicesData;
  const { brassDetail, textileDetail } = siteData.bentoExtras;

  return (
    <section
      id="practice"
      data-chapter="practice"
      className="mx-auto max-w-site px-5 py-24 md:px-10 md:py-32 lg:px-14"
    >
      <div className="mb-12 max-w-3xl md:mb-16">
        <p className="text-label mb-4">IV — The Practice · Services</p>
        <Lines
          as="h2"
          lines={[
            { text: 'Six ways we', italicWord: undefined },
            { text: 'work with you.', italicWord: 'work' },
          ]}
          className="text-[clamp(44px,6.2vw,92px)]"
        />
      </div>

      {/* Desktop 12-col Asymmetric Bento */}
      <div className="hidden lg:grid lg:grid-cols-12 lg:auto-rows-[150px] lg:gap-4">
        {/* 01 Residential Interior Design (5 x 3) */}
        <article
          tabIndex={0}
          data-reveal="mask"
          className="group relative col-span-5 row-span-3 overflow-hidden bg-tone1"
        >
          {s01.asset && (
            <Photo
              asset={s01.asset}
              tag={false}
              className="h-full w-full"
              imgClassName="group-hover:scale-[1.04]"
            />
          )}
          <div className="absolute bottom-4 left-4 right-10 bg-ground/95 p-5 backdrop-blur-sm theme-transition">
            <ServiceCopyBody service={s01} />
          </div>
        </article>

        {/* 02 Interior Decoration (3 x 2) */}
        <article
          tabIndex={0}
          data-reveal="mask"
          data-delay="0.08"
          className="group col-span-3 row-span-2 flex flex-col justify-between bg-surface p-6 theme-transition"
        >
          <ServiceCopyBody service={s02} />
        </article>

        {/* 03 Space Planning — Dark Tile (4 x 2) */}
        <article
          tabIndex={0}
          data-reveal="mask"
          data-delay="0.16"
          className="group relative col-span-4 row-span-2 flex flex-col justify-between overflow-hidden bg-deep p-6 text-[#F5F0E7]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 220 130"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            className="pointer-events-none absolute right-4 top-4 h-28 w-44 text-[#F5F0E7]/25"
          >
            <rect x="10" y="10" width="200" height="110" />
            <line x1="90" y1="10" x2="90" y2="120" />
            <line x1="90" y1="68" x2="210" y2="68" />
            <path d="M90 36 A18 18 0 0 1 108 54" strokeDasharray="3 3" />
            <circle cx="150" cy="38" r="14" />
          </svg>
          <ServiceCopyBody service={s03} dark />
        </article>

        {/* Brass detail photo (2 x 3) */}
        <div
          data-reveal="mask"
          data-delay="0.08"
          className="group col-span-2 row-span-3 overflow-hidden"
        >
          <Photo
            asset={brassDetail}
            className="h-full w-full"
            imgClassName="group-hover:scale-[1.04]"
          />
        </div>

        {/* 04 Furniture & Material Selection — Olive Band (5 x 1) */}
        <article
          tabIndex={0}
          data-reveal="mask"
          data-delay="0.16"
          className="group col-span-5 row-span-1 flex items-center justify-between gap-4 bg-label px-6 py-4 text-ground"
        >
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ground/80">
              {s04.number} · {s04.shortNote}
            </p>
            <h3 className="font-display text-2xl text-ground">{s04.title}</h3>
          </div>
          {s04.linkHref && (
            <Link
              href={s04.linkHref}
              className="shrink-0 text-xs uppercase tracking-[0.18em] text-ground underline underline-offset-4"
            >
              {s04.linkLabel} ↓
            </Link>
          )}
        </article>

        {/* Textile photo (2 x 2) */}
        <div data-reveal="mask" className="group col-span-2 row-span-2 overflow-hidden">
          <Photo
            asset={textileDetail}
            className="h-full w-full"
            imgClassName="group-hover:scale-[1.04]"
          />
        </div>

        {/* 05 Renovation & Transformation (3 x 2) */}
        <article
          tabIndex={0}
          data-reveal="mask"
          data-delay="0.08"
          className="group col-span-3 row-span-2 flex flex-col justify-between bg-surface p-5 theme-transition"
        >
          <div>
            <ServiceCopyBody service={s05} />
          </div>
          {s05.linkHref && (
            <Link
              href={s05.linkHref}
              className="nav-link-underline self-start text-[11px] uppercase tracking-[0.18em] text-display"
            >
              {s05.linkLabel} ↓
            </Link>
          )}
        </article>

        {/* 06 Design Consultation — Outlined Tile (5 x 2) */}
        <article
          tabIndex={0}
          data-reveal="mask"
          data-delay="0.16"
          className="group relative col-span-5 row-span-2 flex items-end justify-between overflow-hidden border border-line p-6"
        >
          <div className="max-w-xs">
            <ServiceCopyBody service={s06} />
            {s06.linkHref && (
              <Link
                href={s06.linkHref}
                className="nav-link-underline mt-4 inline-block text-[11px] uppercase tracking-[0.18em] text-accent"
              >
                {s06.linkLabel} →
              </Link>
            )}
          </div>
          <div
            aria-hidden="true"
            className="arch-crop h-44 w-28 shrink-0 border border-accent/70 transition-transform duration-500 ease-settle group-hover:scale-[1.04]"
          />
        </article>
      </div>

      {/* Mobile & Tablet 2-Column Asymmetric Layout */}
      <div className="grid grid-cols-2 gap-3 lg:hidden">
        <article className="col-span-2 overflow-hidden bg-surface">
          {s01.asset && (
            <Photo asset={s01.asset} className="aspect-[16/10] w-full" />
          )}
          <div className="p-5">
            <ServiceCopyBody service={s01} />
          </div>
        </article>

        <article className="col-span-1 flex flex-col justify-between bg-surface p-4">
          <ServiceCopyBody service={s02} />
        </article>

        <article className="col-span-1 flex flex-col justify-between bg-deep p-4 text-[#F5F0E7]">
          <ServiceCopyBody service={s03} dark />
        </article>

        <div className="col-span-1">
          <Photo asset={brassDetail} compact className="aspect-[3/4] h-full w-full" />
        </div>

        <article className="col-span-1 flex flex-col justify-between bg-label p-4 text-ground">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-ground/80">{s04.number}</p>
            <h3 className="mt-2 font-display text-xl text-ground">{s04.title}</h3>
            <p className="mt-2 text-xs text-ground/85">{s04.description}</p>
          </div>
          {s04.linkHref && (
            <Link href={s04.linkHref} className="mt-3 text-[11px] uppercase tracking-[0.18em] underline">
              {s04.linkLabel} ↓
            </Link>
          )}
        </article>

        <article className="col-span-1 flex flex-col justify-between bg-surface p-4">
          <ServiceCopyBody service={s05} />
          {s05.linkHref && (
            <Link href={s05.linkHref} className="mt-3 text-[11px] uppercase tracking-[0.18em] text-display underline">
              {s05.linkLabel} ↓
            </Link>
          )}
        </article>

        <div className="col-span-1">
          <Photo asset={textileDetail} compact className="aspect-square h-full w-full" />
        </div>

        <article className="col-span-2 flex items-center justify-between gap-4 border border-line p-5">
          <div>
            <ServiceCopyBody service={s06} />
            {s06.linkHref && (
              <Link href={s06.linkHref} className="mt-3 inline-block text-xs uppercase tracking-[0.18em] text-accent underline">
                {s06.linkLabel} →
              </Link>
            )}
          </div>
          <div aria-hidden="true" className="arch-crop h-24 w-16 shrink-0 border border-accent/70" />
        </article>
      </div>
    </section>
  );
}
