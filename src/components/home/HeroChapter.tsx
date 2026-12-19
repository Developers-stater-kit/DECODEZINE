'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap';

export function HeroChapter() {
  const sectionRef = useRef<HTMLElement>(null);
  const archWrapRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      document.documentElement.classList.add('js-ready');
      const root = sectionRef.current;
      if (!root || prefersReducedMotion()) return;

      ensureGsap();
      const archWrap = archWrapRef.current;
      const archImg = archWrap?.querySelector('img');
      const headlineSpans = root.querySelectorAll('.hero-headline .line-mask > span');
      const fadeUps = root.querySelectorAll('[data-hero-fade]');
      const header = document.querySelector('header');

      const tl = gsap.timeline({ defaults: { ease: MOTION.settle } });

      if (archWrap) {
        tl.fromTo(
          archWrap,
          { clipPath: 'inset(0 46% 0 46% round 999px 999px 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0% round 999px 999px 0 0)',
            duration: MOTION.cinematicDur,
            ease: MOTION.reveal,
            clearProps: 'clipPath',
          },
          0.2,
        );
      }

      if (archImg) {
        tl.fromTo(archImg, { scale: 1.15 }, { scale: 1, duration: 2 }, 0.2);

        gsap.to(archImg, {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (headlineSpans.length) {
        tl.fromTo(
          headlineSpans,
          { yPercent: 110 },
          { yPercent: 0, duration: MOTION.revealDur, stagger: 0.08 },
          0.7,
        );
      }

      if (detailRef.current) {
        tl.fromTo(
          detailRef.current,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: MOTION.revealDur },
          1.0,
        );
      }

      if (fadeUps.length) {
        tl.fromTo(
          fadeUps,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, stagger: 0.08 },
          1.25,
        );
      }

      if (header) {
        tl.fromTo(header, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, 0.85);
      }
    },
    { scope: sectionRef },
  );

  const { hero } = siteData;

  return (
    <section
      id="threshold"
      data-chapter="threshold"
      ref={sectionRef}
      className="relative overflow-x-clip pb-16 pt-24 md:pb-24 md:pt-32 lg:pb-28 lg:pt-36"
    >
      <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-10 px-5 md:px-10 lg:grid-cols-12 lg:gap-6 lg:px-14">
        {/* Right visual on desktop, first on mobile (walk through the arch) */}
        <div className="order-1 lg:order-2 lg:col-span-5">
          <div className="relative mx-auto w-[64%] sm:w-[54%] lg:w-full">
            <div
              ref={archWrapRef}
              data-hero-hide
              className="arch-crop aspect-[3/4.3] w-full overflow-hidden"
            >
              <Photo
                asset={hero.archAsset}
                arch
                priority
                className="h-full w-full"
              />
            </div>

            <div
              ref={detailRef}
              data-hero-hide
              className="hidden lg:block absolute -bottom-8 -left-12 z-20 w-40 -rotate-3 shadow-[0_18px_40px_rgba(41,39,37,0.18)]"
            >
              <Photo
                asset={hero.detailAsset}
                compact
                tag={false}
                priority
                className="aspect-square w-full border border-ground/60"
              />
            </div>
          </div>

          <div
            data-hero-fade
            data-hero-hide
            className="mt-5 flex items-center justify-between lg:mt-12"
          >
            <p className="text-caption">{hero.caption}</p>
            <p className="text-caption">
              {hero.archAsset.src ? 'Sample image' : 'Image placeholder'}
            </p>
          </div>
        </div>

        {/* Left editorial copy */}
        <div className="order-2 lg:order-1 lg:col-span-7 lg:pr-6">
          <p data-hero-fade data-hero-hide className="text-label mb-5 md:mb-7">
            {hero.label}
          </p>

          <div data-hero-hide className="hero-headline">
            <Lines
              as="h1"
              reveal={false}
              lines={hero.lines}
              className="text-[clamp(40px,10vw,54px)] sm:text-[clamp(48px,7.2vw,76px)] lg:text-[clamp(50px,5.8vw,98px)] xl:text-[clamp(60px,6.1vw,106px)]"
            />
          </div>

          <p
            data-hero-fade
            data-hero-hide
            className="mt-7 max-w-xl text-[17px] leading-relaxed text-muted md:mt-9"
          >
            {hero.intro}
          </p>

          <div
            data-hero-fade
            data-hero-hide
            className="mt-8 flex flex-wrap items-center gap-6 md:mt-10"
          >
            <Link
              href="/#rooms"
              className="inline-flex items-center gap-2 rounded-full bg-display px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-ground transition-opacity duration-300 hover:opacity-90"
            >
              <span>{hero.primaryCta}</span>
              <span aria-hidden="true">↓</span>
            </Link>

            <Link
              href="/#courtyard"
              className="nav-link-underline text-xs uppercase tracking-[0.18em] text-display"
            >
              {hero.secondaryCta} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
