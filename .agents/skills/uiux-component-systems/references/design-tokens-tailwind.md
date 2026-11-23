# Design Tokens & Tailwind CSS Configuration

## Tailwind CSS Extended Theme (`tailwind.config.ts`)
```ts
import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // FurniView Bespoke Tokens
        alabaster: "#FDFBF7",
        parchment: "#F5F2EB",
        sand: "#EBE6DD",
        charcoal: "#1C1917",
        bronze: "#8C7A6B",
        sage: "#5A665A",
      },
      fontFamily: {
        serif: ["Playfair Display", "Cormorant Garamond", "Georgia", "serif"],
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
```

## CSS Variable Tokens (`globals.css`)
```css
@layer base {
  :root {
    --background: 42 33% 98%;      /* #FDFBF7 Warm Alabaster */
    --foreground: 24 10% 10%;      /* #1C1917 Deep Charcoal */
    --card: 40 25% 97%;            /* #F7F5F0 Warm White Card */
    --card-foreground: 24 10% 10%;
    --primary: 24 10% 10%;         /* Deep Charcoal Primary CTA */
    --primary-foreground: 42 33% 98%;
    --secondary: 40 18% 94%;       /* #F5F2EB Soft Parchment */
    --secondary-foreground: 24 10% 10%;
    --muted: 36 12% 90%;           /* #EBE6DD Sand */
    --muted-foreground: 25 5% 45%; /* #78716C Muted Text */
    --accent: 28 14% 48%;          /* #8C7A6B Warm Bronze */
    --accent-foreground: 42 33% 98%;
    --border: 36 14% 88%;          /* Subtle Stone Divider */
    --input: 36 14% 88%;
    --ring: 24 10% 10%;
    --radius: 0.25rem;             /* 4px crisp architectural radius */
  }
}
```
