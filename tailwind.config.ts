import type { Config } from 'tailwindcss';

/**
 * VJIT Hostel design tokens.
 * Brand colours come from the VJIT asset sheet recorded in the original
 * project: VJIT crimson (#DC143C) and VJIT navy (#1C2951). Supporting
 * neutrals are warm "paper" tones so the product feels institutional and
 * friendly rather than cold SaaS-grey.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FEF2F4',
          100: '#FDE3E7',
          200: '#FBC9D1',
          300: '#F59DAC',
          400: '#EC6680',
          500: '#E23A58',
          600: '#DC143C',
          700: '#B71234',
          800: '#931230',
          900: '#7A132D',
        },
        ink: {
          50: '#F3F5FA',
          100: '#E4E8F2',
          200: '#C9D0E3',
          300: '#A2ADCB',
          400: '#7584AE',
          500: '#4F5F90',
          600: '#3A4877',
          700: '#2A3A6B',
          800: '#1C2951',
          900: '#141E3A',
        },
        paper: {
          DEFAULT: '#FAF7F2',
          100: '#F4EFE6',
          200: '#EAE3D6',
          300: '#DCD2C0',
        },
        marigold: {
          100: '#FDF0D5',
          300: '#F6C66B',
          500: '#EFA52B',
          700: '#B87A12',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(28, 41, 81, 0.06)',
        pop: '0 8px 24px rgba(20, 30, 58, 0.14)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        'slide-in-right': { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        'slide-in-left': { from: { transform: 'translateX(-100%)' }, to: { transform: 'none' } },
        shimmer: { '0%': { opacity: '0.55' }, '50%': { opacity: '1' }, '100%': { opacity: '0.55' } },
      },
      animation: {
        'fade-in': 'fade-in 150ms ease-out',
        'slide-up': 'slide-up 200ms ease-out',
        'slide-in-right': 'slide-in-right 220ms ease-out',
        'slide-in-left': 'slide-in-left 220ms ease-out',
        shimmer: 'shimmer 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
