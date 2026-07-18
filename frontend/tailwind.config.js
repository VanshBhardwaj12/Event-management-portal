/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: '#12181B',
        paper: '#F6F3EC',
        moss: '#2F4A3C',
        signal: '#C4472A',
        sand: '#E7E0D0',
      },
    },
  },
  plugins: [],
};
