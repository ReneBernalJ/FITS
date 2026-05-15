/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#0B0F14",
        surface: "#161B22",
        "surface-2": "#1F2630",
        accent: "#00E676",
        "accent-alt": "#FF3D71",
        "text-primary": "#F5F7FA",
        "text-muted": "#8A94A6",
        border: "#252C37",
      },
      fontFamily: {
        sans: ["Inter", "system-ui"],
        display: ["Sora", "Inter"],
      },
    },
  },
  plugins: [],
};
