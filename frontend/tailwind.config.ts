import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        'bg-primary': '#F5F0E8',
        'bg-dark': '#0B0F1A',
        'card-surface': '#1E2235',
        'section-alt': '#FAF7F2',
        'accent-gold': '#C9A96E',
        'text-primary': '#1E2235',
        'text-muted': '#8A8578',
        'grey-light': '#FAF7F2',
        'error': '#E05B4B',
        border: {
          DEFAULT: "rgba(201, 169, 110, 0.15)",
          subtle: "rgba(201, 169, 110, 0.1)",
          strong: "rgba(201, 169, 110, 0.3)",
          gold: "rgba(201, 169, 110, 0.15)",
        },
        input: "rgba(201, 169, 110, 0.3)",
        ring: "#C9A96E",
        background: "#F5F0E8",
        foreground: "#1E2235",
        primary: {
          DEFAULT: "#C9A96E",
          foreground: "#0B0F1A",
        },
        secondary: {
          DEFAULT: "#FAF7F2",
          foreground: "#1E2235",
        },
        destructive: {
          DEFAULT: "#E05B4B",
          foreground: "#F5F0E8",
        },
        muted: {
          DEFAULT: "#FAF7F2",
          foreground: "#8A8578",
        },
        accent: {
          DEFAULT: "#C9A96E",
          foreground: "#0B0F1A",
        },
        popover: {
          DEFAULT: "#1E2235",
          foreground: "#F5F0E8",
        },
        card: {
          DEFAULT: "#1E2235",
          foreground: "#F5F0E8",
        },
        sidebar: {
          DEFAULT: "#0B0F1A",
          foreground: "#F5F0E8",
          primary: "#C9A96E",
          "primary-foreground": "#0B0F1A",
          accent: "#1E2235",
          "accent-foreground": "#F5F0E8",
          border: "rgba(201, 169, 110, 0.1)",
          ring: "#C9A96E",
        },
      },
      borderRadius: {
        lg: "4px",
        md: "2px",
        sm: "0px",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "marquee": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in-up": "fade-in-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fade-in 0.5s ease-out forwards",
        "marquee": "marquee 30s linear infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
