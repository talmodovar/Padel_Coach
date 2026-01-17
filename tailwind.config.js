/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Light mode
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1'
        },
        // Dark mode
        dark: {
          bg: '#1c1c1e',
          card: '#2c2c2e',
          elevated: '#3a3a3c',
          text: '#ffffff',
          textSecondary: '#98989d'
        },
        // Éléments terrain - COULEURS SPÉCIFIQUES
        team1: {
          DEFAULT: '#3b82f6',    // Bleu pour équipe 1
          light: '#60a5fa',
          dark: '#2563eb'
        },
        team2: {
          DEFAULT: '#ef4444',    // Rouge pour équipe 2
          light: '#f87171',
          dark: '#dc2626'
        },
        coach: {
          DEFAULT: '#f59e0b',    // Orange pour coach
          light: '#fbbf24',
          dark: '#d97706'
        },
        ball: {
          DEFAULT: '#eab308',    // Jaune pour balle
          light: '#facc15',
          dark: '#ca8a04'
        },
        arrow: {
          DEFAULT: '#8b5cf6',    // Violet pour trajectoires
          light: '#a78bfa',
          dark: '#7c3aed'
        }
      },
      borderRadius: {
        'apple': '1.25rem'
      },
      boxShadow: {
        'apple': '0 4px 20px rgba(0, 0, 0, 0.08)',
        'apple-dark': '0 4px 20px rgba(0, 0, 0, 0.3)'
      }
    }
  },
  plugins: [],
}
