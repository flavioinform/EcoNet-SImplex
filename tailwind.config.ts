import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1565C0',
          green: '#2E7D32',
          amber: '#E65100',
        },
      },
    },
  },
  plugins: [],
};

export default config;
