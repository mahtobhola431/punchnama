import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fef9ee',
          100: '#fdf0d3',
          200: '#faddaa',
          300: '#f6c271',
          400: '#f2a036',
          500: '#ef8613',
          600: '#e06b09',
          700: '#ba510a',
          800: '#953f10',
          900: '#793511',
          950: '#411906',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
