'use client';

import React, { useEffect, useRef } from 'react';

export function ScrollRail() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef(false);

  useEffect(() => {
    const update = () => {
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) return;

      const docH = document.documentElement.scrollHeight;
      const winH = window.innerHeight;
      const maxScroll = Math.max(0, docH - winH);

      if (maxScroll <= 10) {
        track.style.opacity = '0';
        return;
      }
      track.style.opacity = '1';

      const trackH = track.clientHeight;
      const thumbH = Math.max(36, Math.min(96, (winH / docH) * trackH));
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const y = progress * (trackH - thumbH);

      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${y}px, 0)`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(document.body);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      ro.disconnect();
    };
  }, []);

  const scrollToClientY = (clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' });
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (dragRef.current) scrollToClientY(e.clientY);
    };
    const onUp = () => {
      dragRef.current = false;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      onPointerDown={(e) => {
        dragRef.current = true;
        scrollToClientY(e.clientY);
      }}
      className="fixed bottom-8 right-2.5 top-[96px] z-40 hidden w-2.5 cursor-pointer justify-center transition-opacity duration-300 md:flex"
    >
      <div className="relative h-full w-[1px] bg-line/60">
        <div
          ref={thumbRef}
          className="absolute -left-[1.5px] top-0 w-[4px] rounded-full bg-display/45 transition-colors duration-300 hover:bg-accent"
        />
      </div>
    </div>
  );
}
