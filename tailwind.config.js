/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta institucional - Derecho UMSA
        'legal-primary': '#1a3a5c',    // Azul oscuro serio
        'legal-secondary': '#2c5f8a',  // Azul medio
        'legal-accent': '#c8a951',     // Dorado/accento elegante
        'legal-light': '#f5f3ef',       // Beige claro
        'legal-dark': '#0d2137',        // Azul más oscuro
        'legal-success': '#2e7d64',     // Verde institucional
        'legal-warning': '#b8860b',      // Dorado oscuro
      },
      fontFamily: {
        'serif': ['Playfair Display', 'Georgia', 'serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'typing': 'typing 0.05s steps(1) infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        typing: {
          '0%, 100%': { opacity: 0 },
          '50%': { opacity: 1 },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
      },
    },
  },
  plugins: [],
}