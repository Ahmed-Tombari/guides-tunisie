import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#007595",
        blue: "#003248",
        "blue-deep": "#013248",
        night: "#003248",
        ink: "#0a0a0a",
        black: "#0a0a0a",
        gray: "#7f7f7f",
        "gray-dark": "#4a4a4a",
        "gray-light": "#f2f2f2",
        muted: "#4a4a4a",
        line: "#f2f2f2",
        bg: "#ffffff",
        surface: "#f2f2f2",
        green: "#00a63e",
        palm: "#00a63e",
        yellow: "#ffd230",
        "yellow-dark": "#856404",
        "yellow-light": "#fff3cd",
        gold: "#ffd230",
        red: "#ef6969",
        pom: "#ef6969",
        terra: "#007595",
        turq: "#007595",
      },
      fontFamily: {
        sans: ["Switzer", "Inter Variable", "Inter", "system-ui", "sans-serif"],
        switzer: ["Switzer", "Inter Variable", "Inter", "system-ui", "sans-serif"],
        playfair: ["Playfair Display Variable", "Playfair Display", "Cormorant Garamond Variable", "Georgia", "serif"],
        serif: ["Playfair Display Variable", "Playfair Display", "Cormorant Garamond Variable", "Georgia", "serif"],
        ar: ["Noto Sans Arabic Variable", "Noto Sans Arabic", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "3xl": "0px 2px 4px 0px rgba(27, 28, 29, 0.04)",
        "4xl": "0px 16px 32px -12px rgba(88, 92, 95, 0.1)",
        soft: "0px 2px 4px 0px rgba(27, 28, 29, 0.04)",
        lifted: "0px 16px 32px -12px rgba(88, 92, 95, 0.12)",
      },
      container: {
        center: true,
        padding: "1rem",
        screens: {
          sm: "640px",
          md: "768px",
          lg: "1024px",
          xl: "1280px",
          "2xl": "1568px",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
