/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#FAF7F0',
        ink: '#1C1B2A',
        indigo: {
          DEFAULT: '#31417A',
          50: '#EEF0F8',
          100: '#D8DCEF',
          400: '#5468A8',
          500: '#31417A',
          600: '#273364',
          700: '#1D2650',
        },
        amber: {
          DEFAULT: '#D98E3F',
          100: '#F6E4C9',
          500: '#D98E3F',
          600: '#B8721F',
        },
        sage: {
          DEFAULT: '#5C8368',
          100: '#DEEAE0',
          500: '#5C8368',
        },
        rose: {
          DEFAULT: '#B95050',
          100: '#F2DCDC',
          500: '#B95050',
        },
        line: '#E4DFD2',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jbmono)', 'monospace'],
      },
      borderRadius: {
        card: '10px',
      },
      boxShadow: {
        tab: '0 1px 0 rgba(28,27,42,0.06)',
      },
    },
  },
  plugins: [],
};
