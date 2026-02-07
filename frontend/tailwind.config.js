/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1e5a9e',
          foreground: '#ffffff',
          50: '#eef6fc',
          100: '#d9eaf8',
          200: '#b9daf2',
          300: '#89c3e9',
          400: '#52a4db',
          500: '#2d87ca',
          600: '#1e5a9e',
          700: '#1a4a82',
          800: '#193e6c',
          900: '#1a355a',
        },
      },
      borderRadius: {
        card: '12px',
        'card-lg': '16px',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)',
      },
    },
  },
  plugins: [],
};
