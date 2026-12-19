export type ThemeMode = 'day' | 'evening';

export const THEME_STORAGE_KEY = 'decodezine-theme';

export const PALETTE_FALLBACK = {
  day: {
    ground: '#F5F0E7',
    surface: '#EDE4D6',
    display: '#49372D',
    sandstone: '#D8C8B3',
    terracotta: '#9D7342',
    olive: '#626B50',
    charcoal: '#292725',
    burgundy: '#702D3D',
    beigeLight: '#FEEACA',
    beigeMid: '#BB9A6C',
    beigeDeep: '#9D7342',
    cyBg: '#E6DCCD',
  },
  evening: {
    ground: '#292725',
    surface: '#342E29',
    display: '#FEEACA',
    sandstone: '#D8C8B3',
    terracotta: '#BB9A6C',
    olive: '#A8B092',
    charcoal: '#292725',
    burgundy: '#702D3D',
    beigeLight: '#FEEACA',
    beigeMid: '#BB9A6C',
    beigeDeep: '#9D7342',
    cyBg: '#1C1A18',
  },
} as const;

/** Read a CSS variable RGB triple from :root / [data-theme] as hex-ready rgb(). */
export function readCssRgb(varName: string, fallbackHex: string): string {
  if (typeof window === 'undefined') return fallbackHex;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  if (!raw) return fallbackHex;
  const parts = raw.split(/\s+/).map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return fallbackHex;
  return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
}

export function getInitialTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'day';
  return document.documentElement.dataset.theme === 'evening' ? 'evening' : 'day';
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  if (mode === 'evening') {
    document.documentElement.dataset.theme = 'evening';
  } else {
    delete document.documentElement.dataset.theme;
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Storage may be disabled in private browsing.
  }
}
