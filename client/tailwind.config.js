/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F1',
        ink: {
          DEFAULT: '#1B2430',
          light: '#5B6572',
        },
        brass: {
          DEFAULT: '#B8863B',
          dark: '#9A6F2E',
          light: '#D1A254',
        },
        sage: {
          DEFAULT: '#64785F',
          light: '#7C9176',
        },
        rust: {
          DEFAULT: '#AE4B3C',
          light: '#C4695A',
        },
        stone: {
          DEFAULT: '#E7E1D4',
          dark: '#D8D0BE',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#1B222B',
        },
        canvas: {
          dark: '#12181F',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(27, 36, 48, 0.04), 0 8px 24px -8px rgba(27, 36, 48, 0.12)',
        'card-hover': '0 4px 12px rgba(27, 36, 48, 0.08), 0 16px 40px -12px rgba(27, 36, 48, 0.20)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
