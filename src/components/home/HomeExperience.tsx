'use client';

import React, { useRef } from 'react';
import { useReveals } from '@/components/Reveal';
import { Thread } from '@/components/Thread';
import { HeroChapter } from '@/components/home/HeroChapter';
import { StatementBand } from '@/components/home/StatementBand';
import { OrbitChapter } from '@/components/home/OrbitChapter';
import { CourtyardChapter } from '@/components/home/CourtyardChapter';
import { PracticeChapter } from '@/components/home/PracticeChapter';
import { MaterialsChapter } from '@/components/home/MaterialsChapter';
import { ConversationChapter } from '@/components/home/ConversationChapter';

export function HomeExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  useReveals(containerRef);

  return (
    <div ref={containerRef} className="relative">
      <Thread containerRef={containerRef} />
      <HeroChapter />
      <StatementBand />
      <OrbitChapter />
      <CourtyardChapter />
      <PracticeChapter />
      <MaterialsChapter />
      <ConversationChapter />
    </div>
  );
}
