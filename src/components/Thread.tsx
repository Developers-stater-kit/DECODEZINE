'use client';

import React, { useEffect, useRef, useState } from 'react';
import { siteData } from '@/utils/data-content';
import { ScrollTrigger } from '@/lib/gsap';

interface NodePos {
  id: string;
  roman: string;
  top: number;
  isLast: boolean;
}

export function Thread({ containerRef }: { containerRef: React.RefObject<HTMLDivElement | null> }) {
  const [nodes, setNodes] = useState<NodePos[]>([]);
  const [reachedCount, setReachedCount] = useState(1);
  const fillRef = useRef<HTMLDivElement>(null);
  const containerTopRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      const containerTop = container.getBoundingClientRect().top + window.scrollY;
      containerTopRef.current = containerTop;
      const sections = Array.from(container.querySelectorAll<HTMLElement>('[data-chapter]'));
      const measured: NodePos[] = sections.map((sec, idx) => {
        const id = sec.dataset.chapter ?? '';
        const meta = siteData.chapters.find((c) => c.id === id);
        const offset = id === 'threshold' ? 132 : 96;
        const absTop = sec.getBoundingClientRect().top + window.scrollY - containerTop + offset;
        return {
          id,
          roman: meta?.roman ?? String(idx + 1),
          top: Math.max(0, absTop),
          isLast: idx === sections.length - 1,
        };
      });
      setNodes(measured);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    ScrollTrigger.addEventListener('refresh', measure);
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      ro.disconnect();
      ScrollTrigger.removeEventListener('refresh', measure);
      window.removeEventListener('resize', measure);
    };
  }, [containerRef]);

  useEffect(() => {
    if (nodes.length < 2) return;

    const updateProgress = () => {
      const containerTop = containerTopRef.current;
      const first = containerTop + nodes[0].top;
      const last = containerTop + nodes[nodes.length - 1].top;
      const currentY = window.scrollY + window.innerHeight * 0.55;
      const progress = Math.max(0, Math.min(1, (currentY - first) / Math.max(1, last - first)));

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${progress})`;
      }

      let count = 0;
      for (const node of nodes) {
        if (currentY >= containerTop + node.top) count += 1;
      }
      const nextCount = Math.max(1, count);
      setReachedCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [containerRef, nodes]);

  if (nodes.length < 2) return null;

  const firstTop = nodes[0].top;
  const height = Math.max(0, nodes[nodes.length - 1].top - firstTop);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 right-0 z-10"
    >
      <div
        className="thread-x absolute w-[1px] bg-thread/20"
        style={{ top: firstTop, height }}
      />
      <div
        ref={fillRef}
        className="thread-x absolute w-[1px] origin-top bg-thread"
        style={{ top: firstTop, height, transform: 'scaleY(0)' }}
      />

      {nodes.map((node, index) => {
        const reached = index < reachedCount;
        return (
          <div
            key={node.id}
            className="thread-x absolute -translate-x-1/2 -translate-y-1/2 flex items-center"
            style={{ top: node.top }}
          >
            <span
              className={`block rounded-full transition-all duration-[700ms] ease-settle ${
                node.isLast
                  ? 'h-3 w-3 bg-burgundy'
                  : reached
                    ? 'h-[9px] w-[9px] scale-[1.15] bg-accent'
                    : 'h-[9px] w-[9px] border border-thread/60 bg-ground'
              }`}
            />
            <span className="ml-3 hidden font-display text-[11px] italic tracking-[0.14em] text-muted md:block">
              {node.roman}
            </span>
          </div>
        );
      })}
    </div>
  );
}
