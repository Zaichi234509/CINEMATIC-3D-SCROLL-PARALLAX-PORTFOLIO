/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#272635',
        forest: '#30303F',
        cyan: '#B1E5F2',
        silver: '#A6A6A8',
        gray: '#CECECE',
        paper: '#E8E9F3',
      },
    },
  },
  plugins: [],
};
