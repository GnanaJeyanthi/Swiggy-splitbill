/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        swiggy: '#FC8019',
        'swiggy-dark': '#E06A0A',
        cream: '#FAF6F1',
        'cream-dark': '#E5D7C3',
        chit: '#FFFDF7',
        ink: '#2B2118',
        'ink-muted': '#6E6054',
        pen: '#2A4D9B',
        chalkboard: '#1E2420',
        line: '#DFD0BC',
        ok: '#2E8B57',
        bad: '#C8402F',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        hand: ['"Caveat"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
