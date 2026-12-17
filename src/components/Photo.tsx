import React from 'react';
import type { ImageAsset, ToneKey } from '@/types/content';

interface PhotoProps {
  asset: ImageAsset;
  arch?: boolean;
  compact?: boolean;
  tag?: string | false;
  fill?: ToneKey;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

const TONE_CLASS: Record<ToneKey, string> = {
  tone1: 'bg-tone1',
  tone2: 'bg-tone2',
  tone3: 'bg-tone3',
};

function hasPositionClass(className: string): boolean {
  return /(?:^|\s)(?:absolute|fixed)(?:\s|$)/.test(className);
}

export function Photo({
  asset,
  arch = false,
  compact = false,
  tag,
  fill,
  priority = false,
  className = '',
  imgClassName = '',
}: PhotoProps) {
  const tone = fill ?? asset.tone ?? 'tone1';
  const positionClass = hasPositionClass(className) ? '' : 'relative';
  const radiusClass = arch ? 'arch-crop' : '';
  const tagText =
    tag === false ? null : tag ?? (asset.src ? 'Sample image' : 'Image placeholder');
  const tagPosition = arch ? 'bottom-3 right-3' : 'top-3 right-3';

  return (
    <div
      className={`${positionClass} overflow-hidden ${TONE_CLASS[tone]} ${radiusClass} ${className}`.trim()}
    >
      {asset.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset.src}
          alt={asset.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          style={{
            objectPosition: asset.focal ?? 'center center',
            filter: 'var(--img-filter)',
          }}
          className={`h-full w-full object-cover ${imgClassName ? `transition-transform duration-[1400ms] ease-settle ${imgClassName}` : ''}`.trim()}
        />
      ) : (
        <div className="relative h-full w-full overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='32' height='32' viewBox='0 0 32 32' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M16 0L32 16L16 32L0 16Z' fill='none' stroke='%23292725' stroke-width='1'/%3E%3Ccircle cx='16' cy='16' r='3' fill='none' stroke='%23292725' stroke-width='0.8'/%3E%3C/svg%3E")`,
              backgroundSize: '32px 32px',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(65% 55% at 32% 28%, rgba(255,255,255,0.22), transparent 70%)',
            }}
          />
          {!compact && (
            <p className="absolute bottom-3 left-3 right-24 text-[10px] uppercase leading-snug tracking-[0.16em] text-display/75">
              {asset.brief}
            </p>
          )}
        </div>
      )}

      {tagText && !compact && (
        <span
          className={`pointer-events-none absolute ${tagPosition} z-10 rounded-full border border-display/15 bg-ground/80 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.18em] text-display backdrop-blur-sm`}
        >
          {tagText}
        </span>
      )}
    </div>
  );
}
