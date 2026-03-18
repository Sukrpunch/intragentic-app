/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#09090b',
          accent: '#7c3aed',
          text: '#f4f4f5',
        },
      },
      backgroundColor: {
        primary: '#09090b',
        accent: '#7c3aed',
      },
      textColor: {
        primary: '#f4f4f5',
        accent: '#7c3aed',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
