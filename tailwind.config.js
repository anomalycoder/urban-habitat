/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1440px",
      },
    },
    extend: {
      colors: {
        // FurniView Primary Editorial Palette
        canvas: "#FFFFFF",
        parchment: "#F8F7F4",
        charcoal: "#191919",
        "stone-muted": "#77736E",
        
        // Accents
        terracotta: {
          DEFAULT: "#B87954",
          light: "#C78C6A",
          dark: "#9E6441",
        },
        "warm-stone": {
          DEFAULT: "#D8D0C5",
          light: "#E4DED5",
          dark: "#C5BBAE",
        },
        "light-grey": "#EAE8E4",

        // Semantic bindings for components
        border: "#EAE8E4",
        input: "#EAE8E4",
        ring: "#191919",
        background: "#FFFFFF",
        foreground: "#191919",
        primary: {
          DEFAULT: "#191919",
          foreground: "#F7F6F3",
          hover: "#2C2C2C",
        },
        secondary: {
          DEFAULT: "#EAE8E4",
          foreground: "#191919",
          hover: "#D8D0C5",
        },
        accent: {
          DEFAULT: "#B87954",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#F7F6F3",
          foreground: "#77736E",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#191919",
        },
      },
      fontFamily: {
        cinzel: ["'Cinzel'", "Georgia", "serif"],
        serif: ["'Cinzel'", "Georgia", "serif"],
        display: ["'Cinzel'", "Georgia", "serif"],
        sans: ["'Plus Jakarta Sans'", "'Manrope'", "system-ui", "-apple-system", "sans-serif"],
        body: ["'Manrope'", "'Plus Jakarta Sans'", "system-ui", "-apple-system", "sans-serif"],
        subfont: ["'Plus Jakarta Sans'", "'Manrope'", "system-ui", "-apple-system", "sans-serif"],
        didone: ["'Bodoni Moda'", "Didot", "'Bodoni MT'", "Georgia", "serif"],
        bodoni: ["'Bodoni Moda'", "Didot", "'Bodoni MT'", "Georgia", "serif"],
        prata: ["'Prata'", "Georgia", "serif"],
        italiana: ["'Italiana'", "Georgia", "serif"],
        "dm-serif": ["'DM Serif Display'", "Georgia", "serif"],
        instrument: ["'Instrument Serif'", "Georgia", "serif"],
        cormorant: ["'Cormorant Garamond'", "Georgia", "serif"],
        playfair: ["'Playfair Display'", "Georgia", "serif"],
      },
      borderRadius: {
        none: "0",
        sm: "2px",
        DEFAULT: "4px",
        md: "6px",
        lg: "8px",
      },
      letterSpacing: {
        widest: "0.15em",
        tightest: "-0.03em",
      },
      boxShadow: {
        subtle: "0 2px 10px rgba(25, 25, 25, 0.04)",
        card: "0 4px 20px rgba(25, 25, 25, 0.06)",
        dropdown: "0 10px 30px rgba(25, 25, 25, 0.08)",
        drawer: "-8px 0 30px rgba(25, 25, 25, 0.12)",
      },
    },
  },
  plugins: [],
}
