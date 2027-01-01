/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        background: { DEFAULT: '#f3e7d8', deep: '#eddcc6' },
        navy: '#173a5e',
        primary: '#1d4e7e',
        ink: '#2b2622',
        muted: '#5f544a',
        accent: { DEFAULT: '#984818', light: '#e9b27c' },
      },
      fontFamily: {
        heading: ['"Saira Extra Condensed"', 'sans-serif'],
        body: ['"Open Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
