import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "var(--color-brand)",
          dark: "var(--color-brand-dark)",
          light: "var(--color-brand-light)",
        },
        panel: "var(--color-panel)",
        "panel-border": "var(--color-border)",
        muted: "var(--color-muted)",
      },
    },
  },
  plugins: [],
};

export default config;
