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
        primary: {
          DEFAULT: '#0F172A', // Midnight Blue
          light: '#1E293B',
          dark: '#020617',
        },
        secondary: {
          DEFAULT: '#D4AF37', // Royal Gold
          light: '#F3E5AB',
          dark: '#AA8C2C',
        },
        background: {
          DEFAULT: '#F1F5F9', // Softer slate background for light mode
          dark: '#0B1120',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#1E293B',
        }
      },
      fontFamily: {
        sans: ['Cairo', 'Inter', 'sans-serif'],
        serif: ['Amiri', 'Merriweather', 'serif'],
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'glass-dark': '0 4px 30px rgba(0, 0, 0, 0.5)',
        'gold': '0 4px 14px 0 rgba(212, 175, 55, 0.39)',
      }
    },
  },
  plugins: [],
}
