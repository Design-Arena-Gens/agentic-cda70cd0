import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        desert: {
          50: "#fef9f3",
          100: "#fcefdc",
          200: "#f7ddb8",
          300: "#f0c48a",
          400: "#e8a75d",
          500: "#df8735",
          600: "#c56a23",
          700: "#a1511f",
          800: "#7e3f1c",
          900: "#643418"
        }
      },
      keyframes: {
        pulseAlarm: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.4" },
          "50%": { transform: "scale(1.2)", opacity: "1" }
        }
      },
      animation: {
        "alarm-pulse": "pulseAlarm 1.2s infinite"
      }
    }
  },
  plugins: []
};

export default config;
