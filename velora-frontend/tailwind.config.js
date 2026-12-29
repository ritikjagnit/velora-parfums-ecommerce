/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F7F4EF',
          soft: '#EFECE6',
          deep: '#E5DFD5',
        },
        burgundy: {
          DEFAULT: '#4A1424',
          deep: '#350D19',
          light: '#692237',
        },
        rose: {
          muted: '#C7939A',
          soft: '#E8D4D7',
          tint: '#F4EAEB',
        },
        charcoal: {
          DEFAULT: '#1E1B1C',
          muted: '#5C5457',
          light: '#8A8184',
        },
        champagne: {
          DEFAULT: '#D9C3A3',
          soft: '#F3ECE0',
          deep: '#BFA37C',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        editorial: '0 20px 50px -15px rgba(30, 27, 28, 0.08)',
        card: '0 10px 30px -10px rgba(74, 20, 36, 0.07)',
      },
    },
  },
  plugins: [],
}
