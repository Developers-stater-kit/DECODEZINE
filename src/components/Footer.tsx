import React from 'react';
import Link from 'next/link';
import { siteData } from '@/utils/data-content';

export function Footer() {
  return (
    <footer className="border-t border-line bg-ground theme-transition">
      <div className="mx-auto max-w-site px-5 pb-12 pt-14 md:px-10 md:pt-16 lg:px-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-label mb-3">Concept</p>
            <p className="font-display text-2xl text-display">{siteData.brand.concept}</p>
            <p className="mt-2 text-sm text-muted">{siteData.brand.tagline}</p>
          </div>

          <div>
            <p className="text-label mb-3">Navigation</p>
            <ul className="space-y-2 text-sm">
              {siteData.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="nav-link-underline text-ink/85 hover:text-display"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-label mb-3">Elsewhere</p>
            <ul className="space-y-2 text-sm">
              {siteData.contact.socials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="nav-link-underline text-ink/85 hover:text-display"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-label mb-3">Studio</p>
            <p className="text-sm text-display">{siteData.contact.city}</p>
            <a
              href={`mailto:${siteData.contact.email}`}
              className="mt-2 inline-block text-sm text-muted underline underline-offset-4 hover:text-display"
            >
              {siteData.contact.email}
            </a>
            <p className="mt-2 text-sm text-muted">{siteData.contact.phone}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>{siteData.brand.sampleNotice}</p>
          <p className="shrink-0 uppercase tracking-[0.16em]">
            {siteData.brand.monogram} · Template Edition
          </p>
        </div>
      </div>
    </footer>
  );
}
