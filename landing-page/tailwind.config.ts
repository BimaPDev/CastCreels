import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

/**
 * Tokens come from the app itself (frontend-mobile/tokens.css and
 * docs/design/tokens.js in the CastCreel repo) so the site and the app read as
 * one product: cream paper, charcoal ink, one terracotta signal.
 */
const ink = '#3C2F2F';
const cream = '#EAE4D7';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Page surface and its pressed shade.
        paper: { DEFAULT: cream, deep: '#D9D4C7' },
        // Raised surfaces. `dark` is the card on the night surface.
        card: { DEFAULT: '#F5F1E8', dark: '#353530' },
        ink: { DEFAULT: ink, mid: '#6B6058', dim: '#8B8678' },
        // Text on dark surfaces.
        cream: { DEFAULT: cream, mid: '#CFC8B7', dim: '#A9A392' },
        // The one signal. `deep` is the text-safe shade on paper, `light` on night.
        amber: { DEFAULT: '#E85D33', strong: '#B8431F', deep: '#A03D20', light: '#F09A7E', soft: '#F4D6C9' },
        // Logo-only accents, used sparingly for water.
        teal: { DEFAULT: '#0B8594', deep: '#0A6772', light: '#6CC3CB', soft: '#CFE3E1' },
        taupe: '#A67C52',
        // Surf: sun-bleached sea for the HookBook water, a faded sunset for the download band.
        sea: { DEFAULT: '#1E4B4C', deep: '#163A3B', abyss: '#102C2D', light: '#3E7F7A', shallow: '#5E9C93', foam: '#BFDDD3' },
        sun: { DEFAULT: '#F2A65A', light: '#F7CF8E', haze: '#F4E2C2' },
        // Night surfaces (dark mode and the charcoal bands).
        night: { DEFAULT: ink, deep: '#2B2B28', raise: '#3F3F39' },
        bgdark: '#2B2B28',
        carddark: '#353530',
        herodark: '#22221F',
        // HookBook rarity, as the app ranks it.
        tier: {
          common: '#8B8678',
          uncommon: '#9A9386',
          rare: '#6B6558',
          veryrare: '#C94A26',
          epic: '#E85D33',
          legendary: '#B03D2E',
        },
      },
      fontFamily: {
        display: ['Shrikhand', 'Georgia', 'serif'],
        sans: ['Fredoka', 'ui-rounded', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        // HUD face for numbers, labels and game UI: SF Mono on Apple devices, JetBrains Mono elsewhere.
        mono: ['ui-monospace', 'SFMono-Regular', '"SF Mono"', '"JetBrains Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)',
        base: 'cubic-bezier(0.22, 1, 0.36, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      transitionDuration: {
        DEFAULT: '300ms',
      },
      boxShadow: {
        // App shadow, lifted for the larger web scale.
        card: '0 1px 2px rgba(60,47,47,0.05), 0 8px 24px -8px rgba(60,47,47,0.14)',
        raised: '0 2px 4px rgba(34,34,31,0.12), 0 32px 64px -24px rgba(34,34,31,0.45)',
      },
      maxWidth: {
        prose: '70ch',
      },
      keyframes: {
        // Sprite idle: two frames, held, like a fish treading water in a game.
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        // Hero entrance: lines rise through a mask, then the card and the fish land.
        rise: {
          '0%': { transform: 'translateY(105%)' },
          '100%': { transform: 'translateY(0)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        land: {
          '0%': { opacity: '0', transform: 'translateY(-48px) rotate(-9deg)' },
          '60%': { opacity: '1', transform: 'translateY(6px) rotate(-2deg)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        'tile-in': {
          '0%': { opacity: '0', transform: 'translateY(10px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        bob: 'bob 1.4s steps(1, end) infinite',
        'tile-in': 'tile-in 420ms cubic-bezier(0.22, 1, 0.36, 1) both',
        rise: 'rise 800ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
        'fade-up': 'fade-up 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
        land: 'land 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both',
      },
      typography: () => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': ink,
            '--tw-prose-headings': ink,
            '--tw-prose-links': '#A03D20',
            '--tw-prose-bold': ink,
            '--tw-prose-counters': '#6B6058',
            '--tw-prose-bullets': '#8B8678',
            '--tw-prose-hr': 'rgba(60,47,47,0.15)',
            '--tw-prose-quotes': ink,
            '--tw-prose-quote-borders': '#E85D33',
            '--tw-prose-captions': '#6B6058',
            '--tw-prose-code': ink,
            '--tw-prose-th-borders': 'rgba(60,47,47,0.2)',
            '--tw-prose-td-borders': 'rgba(60,47,47,0.12)',
            '--tw-prose-invert-body': cream,
            '--tw-prose-invert-headings': cream,
            '--tw-prose-invert-links': '#F09A7E',
            '--tw-prose-invert-bold': cream,
            '--tw-prose-invert-counters': '#CFC8B7',
            '--tw-prose-invert-bullets': '#A9A392',
            '--tw-prose-invert-hr': 'rgba(234,228,215,0.15)',
            '--tw-prose-invert-quotes': cream,
            '--tw-prose-invert-quote-borders': '#E85D33',
            '--tw-prose-invert-captions': '#CFC8B7',
            '--tw-prose-invert-code': cream,
            'h2, h3, h4': {
              fontFamily: 'Shrikhand, Georgia, serif',
              fontWeight: '400',
              letterSpacing: '-0.01em',
            },
            'p, li': {
              lineHeight: '1.7',
            },
          },
        },
      }),
    },
  },
  plugins: [typography],
};

export default config;
