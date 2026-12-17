'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { siteData } from '@/utils/data-content';
import { useTheme } from '@/components/ThemeProvider';
import { Logo } from '@/components/Logo';
import { ensureGsap, gsap, MOTION, prefersReducedMotion } from '@/lib/gsap';

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5V5M12 19V21.5M4.9 4.9L6.7 6.7M17.3 17.3L19.1 19.1M2.5 12H5M19 12H21.5M4.9 19.1L6.7 17.3M17.3 6.7L19.1 4.9" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M20.2 14.5A8.5 8.5 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuListRef = useRef<HTMLUListElement>(null);

  const isHome = pathname === '/';
  const solidBar = !isHome || scrolled || menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (!menuOpen || prefersReducedMotion() || !menuListRef.current) return;

    ensureGsap();
    const items = menuListRef.current.querySelectorAll('li');
    gsap.fromTo(
      items,
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: MOTION.settle },
    );

    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const nextThemeLabel = theme === 'day' ? 'Switch to Evening theme' : 'Switch to Day theme';

  return (
    <>
      <header
        data-hero-hide
        className={`fixed inset-x-0 top-0 z-50 h-[72px] md:h-[84px] theme-transition ${
          solidBar
            ? 'border-b border-line bg-ground/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-full max-w-site items-center justify-between px-5 md:px-10 lg:px-14">
          <Link href="/" aria-label={`${siteData.brand.name} — Home`}>
            <Logo />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
            {siteData.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link-underline text-[13px] uppercase tracking-[0.16em] text-ink/85 hover:text-display"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-4">
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'evening'}
              aria-label={nextThemeLabel}
              title={nextThemeLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-display transition-colors duration-500 ease-settle hover:border-display"
            >
              {theme === 'day' ? <MoonIcon /> : <SunIcon />}
            </button>

            <Link
              href="/#consult"
              className="hidden rounded-full bg-burgundy px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#F5F0E7] transition-opacity duration-300 hover:opacity-90 sm:inline-flex"
            >
              Book a consultation
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-display lg:hidden"
            >
              <span className="sr-only">{menuOpen ? 'Close' : 'Menu'}</span>
              <span className="flex flex-col gap-1.5">
                <span
                  className={`block h-[1px] w-4 bg-current transition-transform duration-300 ${
                    menuOpen ? 'translate-y-[3.5px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`block h-[1px] w-4 bg-current transition-transform duration-300 ${
                    menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site chapters and navigation"
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-ground px-5 pb-10 pt-24 md:px-10 lg:hidden"
        >
          <div>
            <p className="text-label mb-5">Contents — The walk</p>
            <ul ref={menuListRef} className="divide-y divide-line border-y border-line">
              {siteData.chapters.map((chapter) => (
                <li key={chapter.id}>
                  <Link
                    href={`/#${chapter.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-5 py-3.5 text-display"
                  >
                    <span className="w-8 font-display text-sm italic text-accent">
                      {chapter.roman}
                    </span>
                    <span className="font-display text-[34px] leading-none">
                      {chapter.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {siteData.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-xs uppercase tracking-[0.18em] text-muted hover:text-display"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <Link
              href="/#consult"
              onClick={() => setMenuOpen(false)}
              className="inline-flex w-full items-center justify-center rounded-full bg-burgundy px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-[#F5F0E7]"
            >
              Book a consultation
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
