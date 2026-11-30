import type { Config } from 'tailwindcss'

/**
 * VXSWEAR — LAMA Retail monochrome tokens
 * Pure white canvas, soft neutral grey surfaces, jet-black ink, cool neutral
 * grey muted text, crisp light-grey hairlines, pure-black CTAs.
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        'muted-dark': 'rgb(var(--muted-dark) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        bronze: 'rgb(var(--bronze) / <alpha-value>)',
        navy: 'rgb(var(--navy) / <alpha-value>)',
        // Literal swatches for one-off accents.
        alabaster: '#FFFFFF',
        cashmere: '#F7F7F7',
        espresso: '#111111',
        taupe: '#6E6E6E',
        linen: '#E5E5E5',
      },
      fontFamily: {
        display: ['var(--font-cormorant)', 'Cormorant Garamond', 'Georgia', 'serif'],
        serif: ['var(--font-cormorant)', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['var(--font-jost)', 'Jost', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jost)', 'Jost', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        mega: ['clamp(3.25rem, 12vw, 11rem)', { lineHeight: '0.9', letterSpacing: '-0.02em' }],
        huge: ['clamp(2.25rem, 6vw, 5rem)', { lineHeight: '0.95', letterSpacing: '-0.015em' }],
      },
      letterSpacing: {
        luxe: '0.22em',
        wide2: '0.2em',
      },
      transitionTimingFunction: {
        // Slow, understated editorial easing.
        vxs: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        900: '900ms',
        1100: '1100ms',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translate3d(0,0,0)' },
          '100%': { transform: 'translate3d(-50%,0,0)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        riseIn: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        marquee: 'marquee 46s linear infinite',
        shimmer: 'shimmer 1.6s infinite',
        riseIn: 'riseIn 1s cubic-bezier(0.22,1,0.36,1) both',
      },
    },
  },
  plugins: [],
}

export default config
