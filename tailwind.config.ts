import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // VJIT Brand Colors from Asset Sheet
        vjit: {
          red: {
            DEFAULT: '#DC143C',
            light: '#E84A5F',
            dark: '#B71234',
          },
          navy: {
            DEFAULT: '#1C2951',
            light: '#2A3A6B',
            dark: '#141E3A',
          },
        },
        primary: {
          DEFAULT: '#DC143C',
          50: '#fef2f3',
          100: '#fde6e8',
          200: '#fbd0d6',
          300: '#f7a9b4',
          400: '#f17a8c',
          500: '#E84A5F',
          600: '#DC143C',
          700: '#B71234',
          800: '#9a1230',
          900: '#83132e',
        },
        secondary: {
          DEFAULT: '#1C2951',
          50: '#f5f6f9',
          100: '#e9ebf3',
          200: '#d8dbe9',
          300: '#bec4d9',
          400: '#9fa8c5',
          500: '#8690b4',
          600: '#7279a3',
          700: '#636891',
          800: '#545878',
          900: '#1C2951',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
