import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#004482',
          dark: '#002F5C',
          amber: '#D8712F',
          gold: '#E2972C',
          surface: '#F8FAFC',
          ink: '#334155',
        },
      },
    },
  },
  plugins: [],
};

export default config;
