const defaultTheme = require("tailwindcss/defaultTheme");
const colors = require("tailwindcss/colors");
const {
  default: flattenColorPalette,
} = require("tailwindcss/lib/util/flattenColorPalette");
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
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
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        idaclass: "#3a5dae",
        idaclass2: "#74d1ea",
        idaclass3: "#1fb3e5",
        idaclass4: "#0088ca",
        idaclass5: "#1D2F57",
        idaclassGray: "#A59C94",
        idaclassGray2: "#b1b3b3",
        // Landing de eventos reutilizable ("landing-evento"). Temeable por evento
        // sobrescribiendo las CSS vars --evt-* en el wrapper raíz de <LandingEvento>.
        // Los valores fuente viven en globals.css :root.
        // Landing "Sede Oficial IdaClass 2027" (app/sedes-oficiales), colores del mockup.
        // Home (app/(home)), colores del demo de Facundo Leston (petróleo + celeste).
        home: {
          fondo: "#0B2233",
          piso: "#0E4A63",
          hondo: "#071826",
          celeste: "#1FB3E5",
          "celeste-hondo": "#0A76A3",
          "celeste-claro": "#8BD8F2",
          blanco: "#F5F8FB",
          gris: "#B8C4D6",
          tinta: "#4A6072",
          luz: "#ECF3F8",
          pregunta: "#08688F",
          verde: "#25D366",
        },
        // Landing del stream de lanzamiento 2027 (app/eventos/lanzamiento-2027), colores del diseño.
        // Los demás colores de esa landing son los de Tailwind: sky, slate, orange-500 y green.
        stream: {
          fondo: "#022637",
          hondo: "#011A26",
          cierre: "#03314A",
          claro: "#F4F7FA",
          texto: "#C9D6E2",
          gris: "#A9BCCD",
        },
        so: {
          navy: "#022637",
          cyan: "#12b9ec",
          "cyan-dark": "#079bc8",
          ink: "#102a38",
          muted: "#60727d",
          line: "#dce8ed",
          pale: "#f3f8fa",
        },
        le: {
          bg: "var(--evt-bg)",
          graphite: "var(--evt-graphite)",
          "graphite-2": "var(--evt-graphite-2)",
          fg: "var(--evt-fg)",
          muted: "var(--evt-muted)",
          line: "var(--evt-line)",
          accent: "var(--evt-accent)",
          "accent-strong": "var(--evt-accent-strong)",
          navy: "var(--evt-navy)",
          success: "var(--evt-success)",
          danger: "var(--evt-danger)",
          "on-accent": "var(--evt-on-accent)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        barlow: ["var(--font-barlow)", "sans-serif"],
        "barlow-c": ["var(--font-barlow-condensed)", "sans-serif"],
        // --font-montserrat lo define next/font en app/sedes-oficiales/page.jsx.
        montserrat: ["Gotham", "var(--font-montserrat)", "Montserrat", "Arial", "sans-serif"],
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },

        },
        'text-animation': {
          '0%': { transform: 'translateY(0)' },
          '17%': { transform: 'translateY(0)' },
          '34%': { transform: 'translateY(-5.62rem)' },
          '50%': { transform: 'translateY(-5.62rem)' },
          '67%': { transform: 'translateY(-11.24rem)' },
          '84%': { transform: 'translateY(-11.24rem)' },
          '100%': { transform: 'translateY(-16.86rem)' }
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "expo-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.25" },
        },
        "pop-in": {
          "0%": { transform: "scale(0)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "expo-spin": {
          to: { transform: "rotate(360deg)" },
        },
        // Marquee infinito (landing-evento/partners): la pista trae el set de logos
        // dos veces y se desplaza media pista, así el loop no tiene costura.
        "le-marquee": {
          to: { transform: "translateX(-50%)" },
        },
        // Home: flotación con descansos arriba y abajo, y fichas que flotan un poco menos.
        "home-flota": {
          "0%, 18%": { transform: "translateY(0)" },
          "50%, 68%": { transform: "translateY(-6px)" },
          "100%": { transform: "translateY(0)" },
        },
        // La mano que señala las tarjetas de situaciones: baja y vuelve.
        "home-senala": {
          "0%, 100%": { translate: "0 -2px" },
          "50%": { translate: "0 3px" },
        },
        "home-brillo": {
          from: { transform: "translateX(-120%)" },
          to: { transform: "translateX(120%)" },
        },
        // Stream de lanzamiento: el punto de "en vivo" late hacia afuera.
        "stream-pulso": {
          from: { transform: "scale(1)", opacity: "0.85" },
          to: { transform: "scale(2.8)", opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        'text-animation': 'text-animation 8s infinite',
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "expo-blink": "expo-blink 1.6s infinite",
        "pop-in": "pop-in 0.55s cubic-bezier(0.34,1.56,0.64,1) both",
        "expo-spin": "expo-spin 5s linear infinite",
        "le-marquee": "le-marquee var(--le-marquee-duration, 30s) linear infinite",
        "home-flota": "home-flota 7s ease-in-out infinite",
        "home-senala": "home-senala 1.2s ease-in-out infinite",
        "home-gira": "spin 160s linear infinite",
        "home-brillo": "home-brillo 900ms cubic-bezier(0.22,1,0.36,1) 600ms both",
        "stream-pulso": "stream-pulso 1.4s ease-out infinite",
      },

    },
  },
  plugins: [require("tailwindcss-animate"), addVariablesForColors],
}
function addVariablesForColors({ addBase, theme }) {
  let allColors = flattenColorPalette(theme("colors"));
  let newVars = Object.fromEntries(
    Object.entries(allColors).map(([key, val]) => [`--${key}`, val])
  );

  addBase({
    ":root": newVars,
  });
}