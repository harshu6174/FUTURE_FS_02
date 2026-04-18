/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        crmDark: "#020617",     // Background
        crmCard: "#0f172a",     // Table & Cards
        crmBlue: "#3b82f6",     // Blue Icons & Buttons
      },
    },
  },
  plugins: [],
}
