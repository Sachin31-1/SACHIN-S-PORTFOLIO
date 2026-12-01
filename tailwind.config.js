/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FAF7F3",
        ink: "#111111",
        muted: "rgba(17, 17, 17, 0.55)",
        cardBorder: "rgba(0, 0, 0, 0.08)",
      },
      fontFamily: {
        sans: ["Archivo", "Inter", "sans-serif"],
        display: ["Archivo", "sans-serif"],
      },
    },
  },
  plugins: [],
}
