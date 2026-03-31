/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef5ff",
          100: "#dbe8ff",
          200: "#b7d2ff",
          300: "#8ab6ff",
          400: "#5f94ff",
          500: "#2f6fff",
          600: "#1d55d6",
          700: "#163faa",
          800: "#122f7f",
          900: "#0f275f"
        },
        slateBlue: "#1e2a3b"
      },
      boxShadow: {
        soft: "0 10px 30px rgba(16, 24, 40, 0.12)",
        insetSoft: "inset 0 0 0 1px rgba(148, 163, 184, 0.25)"
      }
    }
  },
  plugins: []
};
