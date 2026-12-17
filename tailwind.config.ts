import type { Config } from 'tailwindcss';

const rgb = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ground: rgb('ground'),
        surface: rgb('surface'),
        raised: rgb('raised'),
        ink: rgb('ink'),
        display: rgb('display'),
        muted: rgb('muted'),
        accent: rgb('accent'),
        label: rgb('label'),
        line: rgb('line'),
        tone1: rgb('tone1'),
        tone2: rgb('tone2'),
        tone3: rgb('tone3'),
        deep: rgb('deep'),
        thread: rgb('thread'),
        burgundy: rgb('burgundy'),
        'cy-bg': rgb('cy-bg'),
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      transitionTimingFunction: {
        settle: 'cubic-bezier(0.22, 1, 0.36, 1)',
        reveal: 'cubic-bezier(0.77, 0, 0.18, 1)',
      },
      maxWidth: {
        site: '1440px',
      },
    },
  },
  plugins: [],
};

export default config;
