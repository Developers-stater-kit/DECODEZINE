import type { Metadata } from 'next';
import '@fontsource/newsreader/400.css';
import '@fontsource/newsreader/500.css';
import '@fontsource/newsreader/400-italic.css';
import '@fontsource/newsreader/500-italic.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import './globals.css';

import { ThemeProvider } from '@/components/ThemeProvider';
import { ArchTransitionProvider } from '@/components/ArchTransitionProvider';
import { SmoothScroll } from '@/components/SmoothScroll';
import { ScrollRail } from '@/components/ScrollRail';
import { AmbientCursor } from '@/components/AmbientCursor';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { siteData } from '@/utils/data-content';
import { THEME_STORAGE_KEY } from '@/utils/theme-tokens';

export const metadata: Metadata = {
  title: `${siteData.brand.name} — ${siteData.brand.concept}`,
  description: siteData.brand.tagline,
};

const BOOT_SCRIPT = `
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  setTimeout(function () { root.classList.add('js-ready'); }, 2500);
  try {
    if (localStorage.getItem('${THEME_STORAGE_KEY}') === 'evening') {
      root.dataset.theme = 'evening';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-ground text-ink antialiased">
        <ThemeProvider>
          <ArchTransitionProvider>
            <SmoothScroll />
            <ScrollRail />
            <AmbientCursor />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-display focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-[0.18em] focus:text-ground"
            >
              Skip to main content
            </a>
            <div className="evening-lamp-glow" aria-hidden="true" />
            <Header />
            <main id="main-content">{children}</main>
            <Footer />
          </ArchTransitionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
