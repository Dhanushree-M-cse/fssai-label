/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#e8eef5',
          100: '#c5d4e5',
          500: '#2c5282',
          600: '#1e3a5f',
          700: '#1a3557',
          800: '#142b47',
          900: '#0e1f34',
        },
        success: '#28a745',
        warning: '#fd7e14',
        danger:  '#dc3545',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
