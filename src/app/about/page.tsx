'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { useReveals } from '@/components/Reveal';

export default function AboutPage() {
  const scopeRef = useRef<HTMLDivElement>(null);
  useReveals(scopeRef);

  const { about, conversation } = siteData;

  return (
    <div ref={scopeRef} className="pb-28 pt-32 md:pt-40">
      {/* Intro & Collage */}
      <section className="mx-auto max-w-site px-5 md:px-10 lg:px-14">
        <p className="text-label mb-4">The Studio</p>
        <Lines
          as="h1"
          lines={[
            { text: `${about.headline.before}${about.headline.italic}${about.headline.after}`, italicWord: about.headline.italic },
          ]}
          className="max-w-5xl text-[clamp(48px,7.2vw,112px)]"
        />

        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="space-y-6 text-lg leading-relaxed text-muted lg:col-span-5">
            {about.story.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="grid grid-cols-2 items-start gap-4 lg:col-span-7">
            <div data-reveal="mask" data-speed="0.95">
              <Photo asset={about.collage[0]} className="aspect-[4/5] w-full" />
            </div>
            <div data-reveal="mask" data-delay="0.1" data-speed="1.05" className="mt-12">
              <Photo asset={about.collage[1]} arch className="aspect-[3/4] w-full" />
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="mx-auto mt-24 max-w-site border-t border-line px-5 pt-16 md:px-10 lg:px-14">
        <p className="text-label mb-10">Principles</p>
        <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {about.pillars.map((pillar, idx) => (
            <div
              key={pillar.title}
              data-reveal="fade"
              data-delay={String(idx * 0.08)}
              className="py-6 md:px-8 md:py-2 md:first:pl-0 md:last:pr-0"
            >
              <h2 className="font-display text-3xl text-display md:text-4xl">{pillar.title}</h2>
              <p className="mt-4 text-base leading-relaxed text-muted">{pillar.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Founder */}
      <section className="mx-auto mt-24 max-w-site border-t border-line px-5 pt-16 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div data-reveal="mask" className="lg:col-span-5">
            <Photo asset={conversation.founderAsset} arch tag={false} className="aspect-[4/5] w-full max-w-md" />
          </div>
          <div className="lg:col-span-7">
            <p className="text-label mb-3">Leadership</p>
            <h2 className="font-display text-4xl text-display md:text-6xl">
              {conversation.founderName}
            </h2>
            <p className="text-caption mt-2">{conversation.founderRole}</p>
            <blockquote className="mt-8 font-display text-2xl leading-snug text-display md:text-3xl">
              &ldquo;{conversation.quote}&rdquo;
            </blockquote>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
              {conversation.bio}
            </p>
          </div>
        </div>
      </section>

      {/* Five Rooms of a Process */}
      <section className="mx-auto mt-24 max-w-site border-t border-line px-5 pt-16 md:px-10 lg:px-14">
        <p className="text-label mb-4">Methodology</p>
        <h2 className="font-display text-4xl text-display md:text-5xl">{about.processTitle}</h2>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {about.process.map((step, idx) => (
            <div
              key={step.roman}
              data-reveal="fade"
              data-delay={String(idx * 0.06)}
              className={`border-t border-line pt-5 ${idx % 2 === 1 ? 'lg:mt-10' : ''}`}
            >
              <p className="font-display text-sm italic text-accent">{step.roman}</p>
              <h3 className="mt-2 font-display text-2xl text-display">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-24 max-w-site px-5 md:px-10 lg:px-14">
        <div className="flex flex-col items-start justify-between gap-6 bg-surface p-8 md:flex-row md:items-center md:p-14 theme-transition">
          <div>
            <p className="text-label mb-2">Commissions</p>
            <h2 className="font-display text-3xl text-display md:text-5xl">
              Planning a residence or renovation?
            </h2>
          </div>
          <Link
            href="/contact/"
            className="shrink-0 rounded-full bg-burgundy px-7 py-3.5 text-xs uppercase tracking-[0.18em] text-[#F5F0E7]"
          >
            Book a consultation →
          </Link>
        </div>
      </section>
    </div>
  );
}
