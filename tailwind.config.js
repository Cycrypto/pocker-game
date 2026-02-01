/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'poker-bg': '#0f172a',
        'poker-card': '#ffffff',
        'poker-text': '#f8fafc',
        'poker-accent': '#22c55e',
      }
    },
  },
  plugins: [],
}
