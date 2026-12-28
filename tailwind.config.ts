import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Semantic theme tokens — driven by CSS vars in globals.css
        "t-bg":       "var(--t-bg)",
        "t-surface":  "var(--t-surface)",
        "t-card":     "var(--t-card)",
        "t-elevated": "var(--t-elevated)",
        "t-primary":  "var(--t-primary)",
        "t-secondary":"var(--t-secondary)",
        "t-muted":    "var(--t-muted)",
        "t-faint":    "var(--t-faint)",
        "t-border":   "var(--t-border)",
        gold: "#c9a96e",
      },
    },
  },
  plugins: [],
};
export default config;
