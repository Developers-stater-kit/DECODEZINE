import React from 'react';
import { siteData } from '@/utils/data-content';

interface LogoProps {
  showWordmark?: boolean;
  className?: string;
}

export function LogoMark({ className = 'h-7 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 34"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Outer mehrab arch */}
      <path
        d="M3 31V14C3 7.925 7.925 3 14 3C20.075 3 25 7.925 25 14V31H3Z"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      {/* Inner threshold arch */}
      <path
        d="M8.5 31V15.5C8.5 12.462 10.962 10 14 10C17.038 10 19.5 12.462 19.5 15.5V31"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      {/* Jaali diamond */}
      <path
        d="M14 16L16.5 19.5L14 23L11.5 19.5L14 16Z"
        fill="rgb(var(--accent))"
      />
    </svg>
  );
}

export function Logo({ showWordmark = true, className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-display ${className}`.trim()}>
      <LogoMark className="h-7 w-6 shrink-0" />
      {showWordmark && (
        <span className="font-display text-xl italic tracking-tight md:text-2xl">
          {siteData.brand.name}
        </span>
      )}
    </span>
  );
}
