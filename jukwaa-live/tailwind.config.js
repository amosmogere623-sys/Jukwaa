/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: "#070709",
          900: "#0D0D11",
          800: "#15151C",
          700: "#1F1F29",
          600: "#2C2C3A",
        },
        gold: {
          300: "#F5D77F",
          400: "#E8C15A",
          500: "#D4AF37",
          600: "#B58E22",
          700: "#8A6B16",
        },
      },
    },
  },
  plugins: [],
};
