import React, { useId } from 'react';
import { siteData } from '@/utils/data-content';

interface LogoProps {
  showWordmark?: boolean;
  className?: string;
}

export function LogoMark({ className = 'h-7 w-8' }: { className?: string }) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const dMaskId = `dz-d-${uid}`;
  const zMaskId = `dz-z-${uid}`;

  return (
    <svg
      viewBox="0 0 36 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        {/* Cut clean transparent gaps in D where Z's top & bottom bars pass OVER */}
        <mask id={dMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="32">
          <rect width="36" height="32" fill="white" />
          <line x1="18.2" y1="9" x2="23.8" y2="9" stroke="black" strokeWidth="4.6" />
          <line x1="18.2" y1="23" x2="23.8" y2="23" stroke="black" strokeWidth="4.6" />
        </mask>

        {/* Cut a clean transparent gap in Z's diagonal where D's outer arc passes OVER */}
        <mask id={zMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="36" height="32">
          <rect width="36" height="32" fill="white" />
          <circle cx="23.48" cy="15.24" r="2.7" fill="black" />
        </mask>
      </defs>

      {/* D — vertical spine + exact semicircle centered at (12.5, 16), r=11 */}
      <path
        d="M4 5H12.5A11 11 0 0 1 12.5 27H4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="miter"
        mask={`url(#${dMaskId})`}
      />

      {/* Interlocked bronze Z — weaves over / under / over across D */}
      <path
        d="M13.5 9H31.5L13.5 23H31.5"
        stroke="rgb(var(--accent))"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        mask={`url(#${zMaskId})`}
      />
    </svg>
  );
}

export function Logo({ showWordmark = true, className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 text-display ${className}`.trim()}>
      <LogoMark className="h-7 w-8 shrink-0" />
      {showWordmark && (
        <span className="font-display text-[19px] font-normal tracking-[0.14em] md:text-[21px]">
          {siteData.brand.name}
        </span>
      )}
    </span>
  );
}
