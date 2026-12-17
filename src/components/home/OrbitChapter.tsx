'use client';

import React from 'react';
import { projectsData } from '@/utils/data-content';
import { OrbitDesktop } from '@/components/home/OrbitDesktop';
import { OrbitMobile } from '@/components/home/OrbitMobile';

export function OrbitChapter() {
  return (
    <div id="rooms" data-chapter="rooms">
      <OrbitDesktop projects={projectsData} />
      <OrbitMobile projects={projectsData} />
    </div>
  );
}
