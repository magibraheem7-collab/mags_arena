import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          // Primary accent — signature MAG yellow/lime
          DEFAULT: "#d8f000",
          50: "#fbffe5",
          100: "#f4ffbf",
          200: "#e9ff85",
          300: "#dbff3a",
          400: "#d8f000",
          500: "#b8cc00",
          600: "#8f9e00",
          700: "#6c7600",
          800: "#565d09",
          900: "#494f0d",
        },
        ink: {
          DEFAULT: "#1f2a37",
          light: "#374151",
          muted: "#6b7280",
        },
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "system-ui", "sans-serif"],
        display: ["var(--font-poppins)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(0,0,0,0.12)",
        card: "0 4px 24px -8px rgba(0,0,0,0.10)",
        glow: "0 0 0 4px rgba(216,240,0,0.25)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        "fade-in": "fade-in 0.8s ease-out both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
