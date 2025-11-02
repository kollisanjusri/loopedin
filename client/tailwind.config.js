/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      colors: {
        'deep-indigo': '#4A00E0',
        'pastel-violet': '#E0C3FC',
        'primary': '#4A00E0',
        'secondary': '#8E2DE2',
        'light-violet': '#E0C3FC',
        'glass-bg': 'rgba(255, 255, 255, 0.1)',
        'glass-border': 'rgba(255, 255, 255, 0.18)',
      }
    },
  },
  plugins: [],
}