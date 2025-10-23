/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f2ff',
          100: '#b3d9ff',
          200: '#80c0ff',
          300: '#4da7ff',
          400: '#1a8eff',
          500: '#0075e6',
          600: '#005cb3',
          700: '#004380',
          800: '#002a4d',
          900: '#00111a',
        },
        electric: {
          blue: '#00A8FF',
          green: '#7ED321',
          gray: '#2C3E50',
          lightGray: '#ECF0F1',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
