import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#101C2C",
          950: "#0A121D",
          900: "#101C2C",
          800: "#18293F",
          700: "#243A57",
        },
        charcoal: {
          DEFAULT: "#171B22",
          900: "#171B22",
          800: "#1F252F",
          700: "#2C3442",
        },
        gold: {
          DEFAULT: "#C5A15B",
          light: "#D8BA7D",
          dark: "#A48240",
          muted: "rgba(197, 161, 91, 0.14)",
        },
        ivory: {
          DEFAULT: "#F5F2EA",
          50: "#FAF8F4",
          100: "#F5F2EA",
          200: "#EAE3D3",
          300: "#DDD2BC",
        },
        slate: {
          muted: "#9299A3",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
