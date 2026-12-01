/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#070A08',
        forest: '#101713',
        lime: '#9EFF75',
        emerald: '#27613C',
        paper: '#F1F5F1',
        mist: '#89958C',
      },
    },
  },
  plugins: [],
};
