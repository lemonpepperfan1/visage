/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0A0A0A",
        surface: "#0F0F14",
        "surface-2": "#1A1A24",
        "rose-gold": "#B76E79",
        "rose-gold-light": "#D4939E",
        "rose-gold-dark": "#8A4D58",
        cream: "#F5F0EB",
        "cream-muted": "#C8BFB8",
        muted: "#6B6B7B",
        border: "#2A2A3A",
      },
      fontFamily: {
        sans: ["System"],
      },
    },
  },
  plugins: [],
};
