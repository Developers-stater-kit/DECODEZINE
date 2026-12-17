'use client';

import React, { useRef } from 'react';
import { siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { ensureGsap, gsap, MOTION, prefersReducedMotion, useGSAP } from '@/lib/gsap';

function WordGroup({ text }: { text: string }) {
  const tokens = text.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, idx) => {
        if (!token.trim()) return <React.Fragment key={idx}>{token}</React.Fragment>;
        const isCraft = token === 'craft';
        return (
          <span
            key={idx}
            data-statement-word
            className={isCraft ? 'italic text-accent' : undefined}
          >
            {token}
          </span>
        );
      })}
    </>
  );
}

export function StatementBand() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root || prefersReducedMotion()) return;

      ensureGsap();
      const words = root.querySelectorAll<HTMLElement>('[data-statement-word]');
      const chips = root.querySelectorAll<HTMLElement>('[data-statement-chip]');

      if (words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top 75%',
              end: 'bottom 55%',
              scrub: 0.6,
            },
          },
        );
      }

      if (chips.length) {
        gsap.fromTo(
          chips,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1,
            stagger: 0.12,
            ease: MOTION.settle,
            scrollTrigger: {
              trigger: root,
              start: 'top 70%',
              once: true,
            },
          },
        );
      }
    },
    { scope: containerRef },
  );

  const [pillChip, squareChip, archChip] = siteData.statement.chips;

  return (
    <section
      aria-label="Studio philosophy"
      className="mx-auto max-w-site px-5 py-20 md:px-10 md:py-28 lg:px-14 lg:py-36"
    >
      <div
        ref={containerRef}
        className="mx-auto max-w-5xl text-center font-display text-display"
        style={{ fontSize: 'clamp(32px, 5.2vw, 68px)', lineHeight: 1.2 }}
      >
        <WordGroup text="We design homes " />
        <span
          data-statement-chip
          className="mx-1.5 inline-block h-[1em] w-[1.9em] translate-y-[0.14em] overflow-hidden rounded-full align-baseline"
        >
          <Photo asset={pillChip} compact tag={false} className="h-full w-full" />
        </span>
        <WordGroup text=" that carry the warmth of Indian craft " />
        <span
          data-statement-chip
          className="mx-1.5 inline-block h-[1em] w-[1.3em] translate-y-[0.14em] overflow-hidden rounded-sm align-baseline"
        >
          <Photo asset={squareChip} compact tag={false} className="h-full w-full" />
        </span>
        <WordGroup text=" and the quiet of modern space " />
        <span
          data-statement-chip
          className="mx-1.5 inline-block h-[1.3em] w-[0.95em] translate-y-[0.2em] overflow-hidden arch-crop align-baseline"
        >
          <Photo asset={archChip} arch compact tag={false} className="h-full w-full" />
        </span>
        <WordGroup text=" designed to be lived in for decades." />
      </div>
    </section>
  );
}
