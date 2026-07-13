import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        border: "oklch(var(--border) / <alpha-value>)",
        input: "oklch(var(--input) / <alpha-value>)",
        ring: "oklch(var(--ring) / <alpha-value>)",
        background: "oklch(var(--background) / <alpha-value>)",
        foreground: "oklch(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "oklch(var(--primary) / <alpha-value>)",
          foreground: "oklch(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "oklch(var(--secondary) / <alpha-value>)",
          foreground: "oklch(var(--secondary-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "oklch(var(--destructive) / <alpha-value>)",
          foreground: "oklch(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "oklch(var(--muted) / <alpha-value>)",
          foreground: "oklch(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "oklch(var(--accent) / <alpha-value>)",
          foreground: "oklch(var(--accent-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "oklch(var(--popover) / <alpha-value>)",
          foreground: "oklch(var(--popover-foreground) / <alpha-value>)",
        },
        card: {
          DEFAULT: "oklch(var(--card) / <alpha-value>)",
          foreground: "oklch(var(--card-foreground) / <alpha-value>)",
        },
        success: { DEFAULT: "oklch(var(--success) / <alpha-value>)", foreground: "oklch(var(--success-foreground) / <alpha-value>)" },
        warning: { DEFAULT: "oklch(var(--warning) / <alpha-value>)", foreground: "oklch(var(--warning-foreground) / <alpha-value>)" },
        info: { DEFAULT: "oklch(var(--info) / <alpha-value>)", foreground: "oklch(var(--info-foreground) / <alpha-value>)" },
        warm: { DEFAULT: "oklch(var(--warm) / <alpha-value>)", foreground: "oklch(var(--warm-foreground) / <alpha-value>)" },
        cobalt: { DEFAULT: "oklch(var(--cobalt) / <alpha-value>)", foreground: "oklch(var(--cobalt-foreground) / <alpha-value>)" },
        lime: { DEFAULT: "oklch(var(--lime) / <alpha-value>)", foreground: "oklch(var(--lime-foreground) / <alpha-value>)" },
        coral: { DEFAULT: "oklch(var(--coral) / <alpha-value>)", foreground: "oklch(var(--coral-foreground) / <alpha-value>)" },
        violet: { DEFAULT: "oklch(var(--violet) / <alpha-value>)", foreground: "oklch(var(--violet-foreground) / <alpha-value>)" },
        yellow: { DEFAULT: "oklch(var(--yellow) / <alpha-value>)", foreground: "oklch(var(--yellow-foreground) / <alpha-value>)" },
        "auth-stage": { DEFAULT: "oklch(var(--auth-stage) / <alpha-value>)", foreground: "oklch(var(--auth-stage-foreground) / <alpha-value>)" },
        sidebar: {
          DEFAULT: "oklch(var(--sidebar) / <alpha-value>)",
          foreground: "oklch(var(--sidebar-foreground) / <alpha-value>)",
          muted: "oklch(var(--sidebar-muted) / <alpha-value>)",
          accent: "oklch(var(--sidebar-accent) / <alpha-value>)",
          border: "oklch(var(--sidebar-border) / <alpha-value>)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 3px)",
      },
      boxShadow: {
        lift: "0 16px 34px oklch(0.16 0.03 270 / 0.12)",
        hard: "3px 3px 0 oklch(var(--foreground) / 0.92)",
        "hard-sm": "2px 2px 0 oklch(var(--foreground) / 0.88)",
      },
      transitionTimingFunction: {
        product: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      transitionDuration: { 90: "90ms", 160: "160ms", 220: "220ms", 280: "280ms" },
    },
  },
  plugins: [animate],
};
