/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A2F24',
        leaf: '#2F6F4E',
        mist: '#E8F2EC',
        paper: '#F4F7F5',
        brass: {
          DEFAULT: '#C4A35A',
          deep: '#9A7A3A',
        },
        muted: '#5C6B63',
        danger: '#B85C38',
      },
      fontFamily: {
        display: ['Syne', 'Figtree', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 50px rgba(10, 47, 36, 0.12)',
      },
    },
  },
  plugins: [],
};
