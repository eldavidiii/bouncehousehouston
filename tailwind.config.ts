import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FFF8F0',
        mustard: '#D4A332',
        'mustard-dark': '#B8891A',
        orange: {
          burnt: '#CC5500',
          warm: '#E8732A',
        },
        terracotta: '#C1553B',
        brown: {
          light: '#A67B5B',
          DEFAULT: '#6B4423',
          dark: '#4A2C17',
        },
        beige: {
          light: '#FFF5E6',
          DEFAULT: '#F5E6D3',
          dark: '#E8D5BD',
        },
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        body: ['system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        retro: '1.5rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
